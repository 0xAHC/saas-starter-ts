import { createFileRoute } from "@tanstack/react-router"

import { SITE_ORIGIN } from "#/lib/seo"

const PUBLIC_PATHS = ["/", "/about", "/sign-in", "/sign-up"]

const buildSitemap = () => {
  const lastmod = new Date().toISOString().slice(0, 10)

  const urls = PUBLIC_PATHS.map(
    (path) =>
      `  <url>\n    <loc>${SITE_ORIGIN}${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`
  ).join("\n")

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(buildSitemap(), {
          headers: { "content-type": "application/xml; charset=utf-8" },
        }),
    },
  },
})
