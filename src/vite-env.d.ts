/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Projected from `process.env.BETTER_AUTH_URL` at build time via
   * `define` in `vite.config.ts`. Available to client and server code.
   */
  readonly BETTER_AUTH_URL: string
  /** Cloudflare Turnstile site key (public). */
  readonly VITE_TURNSTILE_SITE_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
