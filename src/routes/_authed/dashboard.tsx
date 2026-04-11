import { createFileRoute } from "@tanstack/react-router"

import { seo } from "#/lib/seo"

const Dashboard = () => (
  <div>
    <h1 className="font-heading text-3xl font-semibold">Dashboard</h1>
    <p className="text-muted-foreground mt-1">Welcome to your dashboard.</p>
  </div>
)

export const Route = createFileRoute("/_authed/dashboard")({
  component: Dashboard,
  head: () =>
    seo({
      noIndex: true,
      path: "/dashboard",
      title: "Dashboard",
    }),
})
