const SITE_NAME = "Acme"
const DEFAULT_DESCRIPTION = "A modern SaaS application."
const DEFAULT_OG_IMAGE = "/icon-512.png"

export const SITE_ORIGIN = (import.meta.env.BETTER_AUTH_URL ?? "").replace(
  /\/$/,
  ""
)

interface SeoOptions {
  title?: string
  description?: string
  path?: string
  image?: string
  noIndex?: boolean
}

export const seo = ({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image = DEFAULT_OG_IMAGE,
  noIndex = false,
}: SeoOptions = {}) => {
  const fullTitle = title ? `${title} — ${SITE_NAME}` : SITE_NAME
  const url = path ? `${SITE_ORIGIN}${path}` : SITE_ORIGIN
  const imageUrl = image.startsWith("http") ? image : `${SITE_ORIGIN}${image}`

  return {
    links: path ? [{ href: url, rel: "canonical" }] : [],
    meta: [
      { title: fullTitle },
      { content: description, name: "description" },
      { content: fullTitle, property: "og:title" },
      { content: description, property: "og:description" },
      { content: "website", property: "og:type" },
      { content: SITE_NAME, property: "og:site_name" },
      { content: url, property: "og:url" },
      { content: imageUrl, property: "og:image" },
      { content: "summary_large_image", name: "twitter:card" },
      { content: fullTitle, name: "twitter:title" },
      { content: description, name: "twitter:description" },
      { content: imageUrl, name: "twitter:image" },
      ...(noIndex ? [{ content: "noindex, nofollow", name: "robots" }] : []),
    ],
  }
}
