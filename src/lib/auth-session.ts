import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"

import { auth } from "#/lib/auth"

export const sanitizeRedirect = (url: unknown) => {
  if (typeof url !== "string" || !url.startsWith("/") || url.startsWith("//")) {
    return "/"
  }
  return url
}

export const getSessionFn = createServerFn({ method: "GET" }).handler(
  async () => {
    const session = await auth.api.getSession({
      headers: getRequestHeaders(),
    })
    return session
  }
)
