"use client"

import { Turnstile as TurnstileWidget } from "@marsidev/react-turnstile"

export { type TurnstileInstance } from "@marsidev/react-turnstile"

export const Turnstile = (
  props: Omit<React.ComponentProps<typeof TurnstileWidget>, "siteKey">
) => (
  <TurnstileWidget
    {...props}
    siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
    options={{ size: "invisible", ...props.options }}
  />
)
