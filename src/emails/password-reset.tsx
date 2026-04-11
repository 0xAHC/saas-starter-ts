import { Button, Link, Section, Text } from "@react-email/components"

import { EmailLayout } from "#/emails/email-layout"

export const PasswordResetEmail = ({ url }: { url: string }) => (
  <EmailLayout preview="Reset your Acme password">
    <Section>
      <Text className="text-primary text-xl font-semibold">
        Reset your password
      </Text>
      <Text className="text-sm text-gray-700">
        We received a request to reset your password. Click the button below to
        choose a new one.
      </Text>
      <Button
        className="bg-primary text-primary-foreground rounded-md px-5 py-3 text-sm font-medium"
        href={url}
      >
        Reset Password
      </Button>
      <Text className="text-muted mt-4 text-xs">
        If the button doesn&apos;t work, copy and paste this link into your
        browser:
      </Text>
      <Link className="text-muted text-xs underline" href={url}>
        {url}
      </Link>
      <Text className="text-muted mt-4 text-xs">
        This link will expire in 1 hour. If you did not request a password
        reset, you can safely ignore this email.
      </Text>
    </Section>
  </EmailLayout>
)
