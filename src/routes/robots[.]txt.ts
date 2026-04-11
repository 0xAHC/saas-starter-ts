import { createFileRoute } from "@tanstack/react-router"

import { SITE_ORIGIN } from "#/lib/seo"

const ROBOTS_BODY = `User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /sign-in
Disallow: /sign-up
Disallow: /forgot-password
Disallow: /reset-password

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(ROBOTS_BODY, {
          headers: { "content-type": "text/plain; charset=utf-8" },
        }),
    },
  },
})
