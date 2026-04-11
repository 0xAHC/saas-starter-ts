import { createFileRoute } from "@tanstack/react-router"

import { seo } from "#/lib/seo"

const About = () => (
  <div>
    <h1 className="font-heading text-3xl font-semibold">About Acme</h1>
    <p className="text-muted-foreground mt-1">
      Replace this page with a description of your product.
    </p>
  </div>
)

export const Route = createFileRoute("/about")({
  component: About,
  head: () =>
    seo({
      description: "About Acme — replace with your product description.",
      path: "/about",
      title: "About",
    }),
})
