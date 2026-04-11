import { render } from "@react-email/components"
import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { captcha } from "better-auth/plugins"
import { createElement } from "react"

import { db } from "#/db"
import { nanoid } from "#/db/helpers"
import { PasswordResetEmail } from "#/emails/password-reset"
import { VerificationEmail } from "#/emails/verification"
import { sendMail } from "#/lib/mail"

export const auth = betterAuth({
  advanced: {
    database: {
      // Use the same base62 nanoid as our app tables for PK consistency.
      // NOTE: this only affects `id` columns — session tokens and verification
      // values are separate columns generated with better-auth's own
      // adversarial-strength RNG, so security is unaffected.
      generateId: () => nanoid(),
    },
  },
  appName: "acme",
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
  }),
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      const html = await render(createElement(PasswordResetEmail, { url }))
      await sendMail({
        html,
        subject: "Reset your Acme password",
        to: user.email,
      })
    },
  },
  emailVerification: {
    autoSignInAfterVerification: true,
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) => {
      const html = await render(createElement(VerificationEmail, { url }))
      await sendMail({
        html,
        subject: "Verify your Acme email",
        to: user.email,
      })
    },
  },
  plugins: [
    captcha({
      endpoints: ["/request-password-reset"],
      provider: "cloudflare-turnstile",
      secretKey: process.env.TURNSTILE_SECRET_KEY ?? "",
    }),
  ],
})
