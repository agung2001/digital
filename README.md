# Agung Sundoro Digital

Digital products marketplace showcasing courses and digital products by Agung Sundoro.

## Installation

1. Run `pnpm install` to install the dependencies.
2. Run `pnpm run dev` to start the development server.

## Production

1. Run `pnpm run build` — type-checks, builds the client + SSR bundles, then prerenders the indexable routes (`/`, hard-coded product landing pages, `404.html`) and regenerates `sitemap.xml` into `dist/`.
2. Run `pnpm run start` to start the PM2 production server (`server.mjs`) on port 1012.
   - Serves prerendered HTML with per-route meta/JSON-LD.
   - Returns a real HTTP 404 for unknown paths.
   - Long-lived immutable caching for hashed `/assets/*`.

Use `pnpm run serve` to run `server.mjs` directly without PM2, or `pnpm run preview` for Vite's preview server.

## PM2 Commands

- `pnpm run start` - Start the application
- `pnpm run stop` - Stop the application
- `pnpm run restart` - Restart the application
- `pnpm run delete` - Delete the PM2 process

## Development

Run `pnpm run dev` to start the development server on port 2012.

## Data

Products are loaded from `marketplace.json` in the public directory.
