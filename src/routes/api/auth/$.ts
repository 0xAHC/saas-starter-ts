import { createFileRoute } from "@tanstack/react-router"

import { auth } from "#/lib/auth"

// Catch-all handler for every better-auth endpoint (/api/auth/sign-up/email,
// /api/auth/session, /api/auth/callback/*, etc.). The $.ts filename matches
// any path under /api/auth/ and forwards the Request to `auth.handler`, which
// dispatches to the correct better-auth route internally.
const handler = ({ request }: { request: Request }) => auth.handler(request)

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      DELETE: handler,
      GET: handler,
      OPTIONS: handler,
      PATCH: handler,
      POST: handler,
    },
  },
})
