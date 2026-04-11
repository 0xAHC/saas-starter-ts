import { Button, Link, Section, Text } from "@react-email/components"

import { EmailLayout } from "#/emails/email-layout"

export const VerificationEmail = ({ url }: { url: string }) => (
  <EmailLayout preview="Verify your Acme account">
    <Section>
      <Text className="text-primary text-xl font-semibold">
        Verify your email address
      </Text>
      <Text className="text-sm text-gray-700">
        Thanks for signing up for Acme. Click the button below to verify your
        email address and activate your account.
      </Text>
      <Button
        className="bg-primary text-primary-foreground rounded-md px-5 py-3 text-sm font-medium"
        href={url}
      >
        Verify Email Address
      </Button>
      <Text className="text-muted mt-4 text-xs">
        If the button doesn&apos;t work, copy and paste this link into your
        browser:
      </Text>
      <Link className="text-muted text-xs underline" href={url}>
        {url}
      </Link>
      <Text className="text-muted mt-4 text-xs">
        This link will expire in 1 hour. If you did not create an account, you
        can safely ignore this email.
      </Text>
    </Section>
  </EmailLayout>
)
