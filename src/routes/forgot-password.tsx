import { useForm } from "@tanstack/react-form"
import { Link, createFileRoute, redirect } from "@tanstack/react-router"
import { Mail } from "lucide-react"
import { useRef, useState } from "react"
import { z } from "zod"

import { AuthCard } from "#/components/auth-card"
import { Turnstile } from "#/components/turnstile"
import type { TurnstileInstance } from "#/components/turnstile"
import { Alert, AlertDescription } from "#/components/ui/alert"
import { Button } from "#/components/ui/button"
import {
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from "#/components/ui/card"
import { Field, FieldError, FieldLabel } from "#/components/ui/field"
import { Form } from "#/components/ui/form"
import { Input } from "#/components/ui/input"
import { authClient } from "#/lib/auth-client"
import { getSessionFn } from "#/lib/auth-session"
import { seo } from "#/lib/seo"

const forgotPasswordSchema = z.object({
  email: z.email("Please enter a valid email address"),
})

const ForgotPasswordPage = () => {
  const [serverError, setServerError] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [captchaToken, setCaptchaToken] = useState("")
  const turnstileRef = useRef<TurnstileInstance>(null)

  const form = useForm({
    defaultValues: { email: "" },
    onSubmit: async ({ value }) => {
      setServerError("")
      const { error } = await authClient.requestPasswordReset({
        email: value.email,
        fetchOptions: {
          headers: { "x-captcha-response": captchaToken },
        },
        redirectTo: "/reset-password",
      })
      if (error) {
        setServerError(error.message ?? "Failed to send reset email")
        turnstileRef.current?.reset()
        setCaptchaToken("")
        return
      }
      setSubmitted(true)
    },
    validators: { onBlur: forgotPasswordSchema },
  })

  if (submitted) {
    return (
      <AuthCard>
        <CardHeader className="items-center text-center">
          <div className="bg-muted flex size-12 items-center justify-center rounded-full">
            <Mail className="text-muted-foreground size-6" />
          </div>
          <CardTitle>Check your email</CardTitle>
          <CardDescription>
            If an account exists with that email, we sent a password reset link.
            Please check your inbox.
          </CardDescription>
        </CardHeader>
        <CardFooter className="text-muted-foreground justify-center text-sm">
          <Link
            to="/sign-in"
            search={{ redirect: "/" }}
            className="text-foreground font-medium hover:underline"
          >
            Back to sign in
          </Link>
        </CardFooter>
      </AuthCard>
    )
  }

  return (
    <AuthCard>
      <CardHeader>
        <CardTitle>Forgot password</CardTitle>
        <CardDescription>
          Enter your email and we&apos;ll send you a reset link
        </CardDescription>
      </CardHeader>
      <CardPanel>
        <Form
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          {serverError && (
            <Alert variant="error">
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}
          <form.Field name="email">
            {(field) => (
              <Field>
                <FieldLabel>Email</FieldLabel>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <FieldError match>
                    {field.state.meta.errors[0]?.message}
                  </FieldError>
                )}
              </Field>
            )}
          </form.Field>
          <Turnstile
            ref={turnstileRef}
            onSuccess={setCaptchaToken}
            onExpire={() => setCaptchaToken("")}
            onError={() => setCaptchaToken("")}
          />
          <form.Subscribe selector={(s) => s.isSubmitting}>
            {(isSubmitting) => (
              <Button
                type="submit"
                loading={isSubmitting}
                disabled={!captchaToken}
                className="mt-2"
              >
                Send reset link
              </Button>
            )}
          </form.Subscribe>
        </Form>
      </CardPanel>
      <CardFooter className="text-muted-foreground justify-center text-sm">
        <Link
          to="/sign-in"
          search={{ redirect: "/" }}
          className="text-foreground font-medium hover:underline"
        >
          Back to sign in
        </Link>
      </CardFooter>
    </AuthCard>
  )
}

export const Route = createFileRoute("/forgot-password")({
  beforeLoad: async () => {
    const session = await getSessionFn()
    if (session) {
      throw redirect({ to: "/" })
    }
  },
  component: ForgotPasswordPage,
  head: () =>
    seo({
      description: "Request a password reset link for your Acme account.",
      noIndex: true,
      path: "/forgot-password",
      title: "Forgot password",
    }),
})
