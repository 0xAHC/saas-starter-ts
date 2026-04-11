import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"

import { getSessionFn } from "#/lib/auth-session"

export const Route = createFileRoute("/_authed")({
  beforeLoad: async ({ location }) => {
    const session = await getSessionFn()
    if (!session) {
      throw redirect({
        search: { redirect: location.href },
        to: "/sign-in",
      })
    }
    return { session }
  },
  component: () => <Outlet />,
})
