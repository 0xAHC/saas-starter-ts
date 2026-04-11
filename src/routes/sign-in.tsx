import { useForm } from "@tanstack/react-form"
import {
  Link,
  createFileRoute,
  getRouteApi,
  useNavigate,
} from "@tanstack/react-router"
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

const routeApi = getRouteApi("/sign-in")

const signInSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
})

const SignInPage = () => {
  const { redirect } = routeApi.useSearch()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState("")

  const form = useForm({
    defaultValues: { email: "", password: "" },
    onSubmit: async ({ value }) => {
      setServerError("")
      const { error } = await authClient.signIn.email(value)
      if (error) {
        setServerError(error.message ?? "Sign in failed")
        return
      }
      navigate({ replace: true, to: redirect })
    },
    validators: { onBlur: signInSchema },
  })

  return (
    <AuthCard>
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>Welcome back</CardDescription>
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
          <form.Field name="password">
            {(field) => (
              <Field>
                <FieldLabel>Password</FieldLabel>
                <Input
                  type="password"
                  placeholder="Your password"
                  autoComplete="current-password"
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
                Sign in
              </Button>
            )}
          </form.Subscribe>
          <div className="text-center text-sm">
            <Link
              to="/forgot-password"
              className="text-muted-foreground hover:text-foreground"
            >
              Forgot password?
            </Link>
          </div>
        </Form>
      </CardPanel>
      <CardFooter className="text-muted-foreground justify-center text-sm">
        Don&apos;t have an account?{" "}
        <Link
          to="/sign-up"
          search={{ redirect }}
          className="text-foreground ml-1 font-medium hover:underline"
        >
          Sign up
        </Link>
      </CardFooter>
    </AuthCard>
  )
}

export const Route = createFileRoute("/sign-in")({
  beforeLoad: async ({ search }) => {
    const session = await getSessionFn()
    if (session) {
      throw new Response(null, {
        headers: { Location: search.redirect },
        status: 302,
      })
    }
  },
  component: SignInPage,
  head: () =>
    seo({
      description: "Sign in to your Acme account.",
      noIndex: true,
      path: "/sign-in",
      title: "Sign in",
    }),
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: sanitizeRedirect(search.redirect),
  }),
})
