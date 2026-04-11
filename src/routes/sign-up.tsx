import { useForm } from "@tanstack/react-form"
import { Link, createFileRoute, getRouteApi } from "@tanstack/react-router"
import { Mail } from "lucide-react"
import { useState } from "react"
import { z } from "zod"

import { AuthCard } from "#/components/auth-card"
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
import { getSessionFn, sanitizeRedirect } from "#/lib/auth-session"
import { seo } from "#/lib/seo"

const routeApi = getRouteApi("/sign-up")

const signUpSchema = z.object({
  email: z.email("Please enter a valid email address"),
  name: z.string().min(1, "Name is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

const SignUpPage = () => {
  const { redirect } = routeApi.useSearch()
  const [serverError, setServerError] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const form = useForm({
    defaultValues: { email: "", name: "", password: "" },
    onSubmit: async ({ value }) => {
      setServerError("")
      const { error } = await authClient.signUp.email(value)
      if (error) {
        setServerError(error.message ?? "Sign up failed")
        return
      }
      setSubmitted(true)
    },
    validators: { onBlur: signUpSchema },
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
            We sent you a verification link. Please check your inbox to verify
            your account.
          </CardDescription>
        </CardHeader>
        <CardFooter className="text-muted-foreground justify-center text-sm">
          Already verified?{" "}
          <Link
            to="/sign-in"
            search={{ redirect }}
            className="text-foreground ml-1 font-medium hover:underline"
          >
            Sign in
          </Link>
        </CardFooter>
      </AuthCard>
    )
  }

  return (
    <AuthCard>
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
        <CardDescription>Get started with Acme</CardDescription>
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
          <form.Field name="name">
            {(field) => (
              <Field>
                <FieldLabel>Name</FieldLabel>
                <Input
                  type="text"
                  placeholder="Your name"
                  autoComplete="name"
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
          <form.Field name="password">
            {(field) => (
              <Field>
                <FieldLabel>Password</FieldLabel>
                <Input
                  type="password"
                  placeholder="Create a password"
                  autoComplete="new-password"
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
          <form.Subscribe selector={(s) => s.isSubmitting}>
            {(isSubmitting) => (
              <Button type="submit" loading={isSubmitting} className="mt-2">
                Sign up
              </Button>
            )}
          </form.Subscribe>
        </Form>
      </CardPanel>
      <CardFooter className="text-muted-foreground justify-center text-sm">
        Already have an account?{" "}
        <Link
          to="/sign-in"
          search={{ redirect }}
          className="text-foreground ml-1 font-medium hover:underline"
        >
          Sign in
        </Link>
      </CardFooter>
    </AuthCard>
  )
}

export const Route = createFileRoute("/sign-up")({
  beforeLoad: async ({ search }) => {
    const session = await getSessionFn()
    if (session) {
      throw new Response(null, {
        headers: { Location: search.redirect },
        status: 302,
      })
    }
  },
  component: SignUpPage,
  head: () =>
    seo({
      description: "Create your Acme account.",
      noIndex: true,
      path: "/sign-up",
      title: "Sign up",
    }),
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: sanitizeRedirect(search.redirect),
  }),
})
