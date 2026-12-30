/**
 * Production static server for the prerendered dist/ output.
 *
 * - Serves prerendered HTML for known routes with HTTP 200
 * - Serves dist/404.html with a real 404 status for unknown paths
 * - Long-lived immutable caching for hashed /assets/*, sane caching elsewhere
 * - Gzip compression for text responses
 */
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'dist')
const PORT = Number(process.env.PORT || 1012)
const HOST = process.env.HOST || '0.0.0.0'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
}

const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt', '.svg'])

const cacheControlFor = (pathname) => {
  if (pathname.startsWith('/assets/')) return 'public, max-age=31536000, immutable'
  if (pathname.startsWith('/img/')) return 'public, max-age=604800'
  if (pathname.endsWith('.json')) return 'public, max-age=0, must-revalidate'
  if (pathname === '/robots.txt' || pathname === '/sitemap.xml') return 'public, max-age=3600'
  return 'no-cache'
}

const gzipCache = new Map()

const isFile = async (filePath) => {
  try {
    return (await stat(filePath)).isFile()
  } catch {
    return false
  }
}

const sendFile = async (req, res, filePath, options = {}) => {
  const { status = 200, cacheControl, pathname = req.url } = options
  const info = await stat(filePath)
  const ext = path.extname(filePath).toLowerCase()
  const contentType = MIME[ext] || 'application/octet-stream'

  const etag = `W/"${info.size}-${Math.trunc(info.mtimeMs)}"`
  const headers = {
    'Content-Type': contentType,
    'Cache-Control': cacheControl || cacheControlFor(pathname),
    'X-Content-Type-Options': 'nosniff',
    ETag: etag,
  }

  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, headers)
    res.end()
    return
  }

  const acceptsGzip = /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))
  let body = await readFile(filePath)

  if (acceptsGzip && COMPRESSIBLE.has(ext) && body.length > 1024) {
    const cacheKey = `${filePath}:${info.size}:${Math.trunc(info.mtimeMs)}`
    let cached = gzipCache.get(cacheKey)
    if (!cached) {
      cached = gzipSync(body, { level: 6 })
      gzipCache.set(cacheKey, cached)
    }
    body = cached
    headers.Vary = 'Accept-Encoding'
    headers['Content-Encoding'] = 'gzip'
  }

  headers['Content-Length'] = String(body.length)
  res.writeHead(status, headers)
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  res.end(body)
}

const server = createServer(async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' })
      res.end('Method Not Allowed')
      return
    }

    const url = new URL(req.url || '/', 'http://localhost')
    let pathname
    try {
      pathname = decodeURIComponent(url.pathname)
    } catch {
      pathname = url.pathname
    }

    if (pathname.includes('\0')) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Bad Request')
      return
    }

    const candidate = path.resolve(ROOT, `.${path.posix.normalize(pathname)}`)
    if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Forbidden')
      return
    }

    if (pathname === '/' || pathname === '/index.html') {
      await sendFile(req, res, path.join(ROOT, 'index.html'), { cacheControl: 'no-cache' })
      return
    }

    // Static files (hashed assets, images, JSON, robots, sitemap, ...).
    if (await isFile(candidate)) {
      await sendFile(req, res, candidate)
      return
    }

    // Prerendered route directories, e.g. /product/<slug> -> dist/product/<slug>/index.html.
    const dirIndex = path.join(candidate, 'index.html')
    if (await isFile(dirIndex)) {
      await sendFile(req, res, dirIndex, { cacheControl: 'no-cache' })
      return
    }

    // Unknown route -> real 404 page with HTTP 404 status.
    await sendFile(req, res, path.join(ROOT, '404.html'), {
      status: 404,
      cacheControl: 'no-cache',
      pathname: '/404.html',
    })
  } catch (error) {
    console.error('request failed:', error)
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    }
    res.end('Internal Server Error')
  }
})

server.listen(PORT, HOST, () => {
  console.log(`digital.agungsundoro.com server listening on http://${HOST}:${PORT}`)
})
