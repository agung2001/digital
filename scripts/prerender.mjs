/**
 * Prerenders every indexable route (home + hard-coded product landing pages)
 * into static HTML with route-specific head tags and JSON-LD, writes a real
 * 404 page, and regenerates sitemap.xml with the current build date.
 *
 * Runs after `vite build` (client) and `vite build --ssr` (dist-ssr).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(root, 'dist')
const templatePath = path.join(distDir, 'index.html')
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js')
const SITE_URL = 'https://digital.agungsundoro.com'

const data = JSON.parse(await readFile(path.join(root, 'public', 'marketplace.json'), 'utf8'))
const templateCopyPath = path.join(root, 'dist-ssr', 'index.template.html')
let template = await readFile(templatePath, 'utf8')
if (!template.includes('<!--app-html-->')) {
  // Re-running prerender without a fresh client build: reuse the saved shell.
  template = await readFile(templateCopyPath, 'utf8')
} else {
  await writeFile(templateCopyPath, template)
}
const { render, getPrerenderRoutes } = await import(pathToFileURL(ssrEntry).href)

const routes = getPrerenderRoutes(data)

const safeJson = JSON.stringify(data)
  .replace(/</g, '\\u003c')
  .replace(/>/g, '\\u003e')
  .replace(/&/g, '\\u0026')
const dataScript = `<script>window.__MARKETPLACE__=${safeJson}</script>`

const inject = (pageTemplate, html, head, teleports = '') => {
  let out = pageTemplate

  if (out.includes('<!--seo:start-->') && out.includes('<!--seo:end-->')) {
    out = out.replace(
      /<!--seo:start-->[\s\S]*?<!--seo:end-->/,
      () => `<!--seo:start-->\n    ${head}\n    <!--seo:end-->`,
    )
  } else {
    throw new Error('index.html is missing the <!--seo:start--> ... <!--seo:end--> markers')
  }

  if (out.includes('<!--app-html-->')) {
    out = out.replace('<!--app-html-->', () => html)
  } else {
    throw new Error('index.html is missing the <!--app-html--> marker')
  }

  if (out.includes('<!--app-data-->')) {
    out = out.replace('<!--app-data-->', () => dataScript)
  } else {
    out = out.replace('</body>', () => `  ${dataScript}\n  </body>`)
  }

  // Teleport targets (modals/palette → body) must be the first thing inside
  // <body> so Vue's hydration finds the SSR anchors before the app container.
  if (teleports) {
    out = out.replace('<body>', () => `<body>${teleports}`)
  }

  return out
}

for (const route of routes) {
  const { html, head, teleports } = await render(route, data)
  const page = inject(template, html, head, teleports)
  const outFile =
    route === '/'
      ? templatePath
      : path.join(distDir, route.replace(/^\//, ''), 'index.html')

  await mkdir(path.dirname(outFile), { recursive: true })
  await writeFile(outFile, page)
  console.log(`prerendered ${route} -> ${path.relative(root, outFile)}`)
}

// Static 404 page (served with a real 404 status by server.mjs).
const notFound = await render('/404', data)
await writeFile(
  path.join(distDir, '404.html'),
  inject(template, notFound.html, notFound.head, notFound.teleports),
)
console.log('prerendered 404 -> dist/404.html')

// Regenerate sitemap with the current build date and every indexable route.
const lastmod = new Date().toISOString().slice(0, 10)
const urlEntries = routes
  .map((route) => {
    const loc = `${SITE_URL}${route === '/' ? '/' : route}`
    const priority = route === '/' ? '1.0' : '0.8'
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      '    <changefreq>weekly</changefreq>',
      `    <priority>${priority}</priority>`,
      '  </url>',
    ].join('\n')
  })
  .join('\n')

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`
await writeFile(path.join(distDir, 'sitemap.xml'), sitemap)
console.log(`generated dist/sitemap.xml (${routes.length} urls, lastmod ${lastmod})`)
