import { useForm } from "@tanstack/react-form"
import { Link, createFileRoute, getRouteApi } from "@tanstack/react-router"
import { CheckCircle, TriangleAlert } from "lucide-react"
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
import { seo } from "#/lib/seo"

const routeApi = getRouteApi("/reset-password")

const resetPasswordSchema = z
  .object({
    confirmPassword: z.string().min(1, "Please confirm your password"),
    password: z.string().min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

const ResetPasswordPage = () => {
  const { token } = routeApi.useSearch()
  const [serverError, setServerError] = useState("")
  const [success, setSuccess] = useState(false)

  const form = useForm({
    defaultValues: { confirmPassword: "", password: "" },
    onSubmit: async ({ value }) => {
      setServerError("")
      const { error } = await authClient.resetPassword({
        newPassword: value.password,
        token: String(token ?? ""),
      })
      if (error) {
        setServerError(error.message ?? "Failed to reset password")
        return
      }
      setSuccess(true)
    },
    validators: { onBlur: resetPasswordSchema },
  })

  if (!token) {
    return (
      <AuthCard>
        <CardHeader className="items-center text-center">
          <div className="bg-destructive/10 flex size-12 items-center justify-center rounded-full">
            <TriangleAlert className="text-destructive size-6" />
          </div>
          <CardTitle>Invalid reset link</CardTitle>
          <CardDescription>
            This password reset link is invalid or has expired. Please request a
            new one.
          </CardDescription>
        </CardHeader>
        <CardFooter className="justify-center">
          <Button variant="outline" render={<Link to="/forgot-password" />}>
            Request new link
          </Button>
        </CardFooter>
      </AuthCard>
    )
  }

  if (success) {
    return (
      <AuthCard>
        <CardHeader className="items-center text-center">
          <div className="bg-success/10 flex size-12 items-center justify-center rounded-full">
            <CheckCircle className="text-success size-6" />
          </div>
          <CardTitle>Password reset</CardTitle>
          <CardDescription>
            Your password has been reset successfully. You can now sign in with
            your new password.
          </CardDescription>
        </CardHeader>
        <CardFooter className="justify-center">
          <Button render={<Link to="/sign-in" search={{ redirect: "/" }} />}>
            Sign in
          </Button>
        </CardFooter>
      </AuthCard>
    )
  }

  return (
    <AuthCard>
      <CardHeader>
        <CardTitle>Reset password</CardTitle>
        <CardDescription>Enter your new password</CardDescription>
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
          <form.Field name="password">
            {(field) => (
              <Field>
                <FieldLabel>New password</FieldLabel>
                <Input
                  type="password"
                  placeholder="New password"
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
          <form.Field name="confirmPassword">
            {(field) => (
              <Field>
                <FieldLabel>Confirm password</FieldLabel>
                <Input
                  type="password"
                  placeholder="Confirm password"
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
                Reset password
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

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
  head: () =>
    seo({
      description: "Choose a new password for your Acme account.",
      noIndex: true,
      path: "/reset-password",
      title: "Reset password",
    }),
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : undefined,
  }),
})
