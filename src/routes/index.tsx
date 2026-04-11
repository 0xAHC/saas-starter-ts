import { createFileRoute } from "@tanstack/react-router"

import { seo } from "#/lib/seo"

const Home = () => (
  <div>
    <h1 className="font-heading text-3xl font-semibold">Welcome to Acme</h1>
    <p className="text-muted-foreground mt-1">
      A modern SaaS starter built on TanStack Start.
    </p>
  </div>
)

export const Route = createFileRoute("/")({
  component: Home,
  head: () =>
    seo({
      description: "Welcome to Acme — a modern SaaS application.",
      path: "/",
      title: "Home",
    }),
})
