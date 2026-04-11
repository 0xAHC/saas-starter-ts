import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Tailwind,
  Text,
} from "@react-email/components"
import type React from "react"

const tailwindConfig = {
  theme: {
    extend: {
      colors: {
        muted: "#a8a29e",
        primary: "#302d2b",
        "primary-foreground": "#fafaf9",
      },
    },
  },
}

export const EmailLayout = ({
  children,
  preview,
}: {
  children: React.ReactNode
  preview: string
}) => (
  <Html>
    <Head />
    <Preview>{preview}</Preview>
    <Tailwind config={tailwindConfig}>
      <Body className="mx-auto my-0 bg-white font-sans">
        <Container className="mx-auto max-w-140 px-6 py-10">
          <Section>
            <Heading className="text-primary text-2xl font-bold">Acme</Heading>
          </Section>
          <Hr className="my-6 border-gray-200" />
          {children}
          <Hr className="my-6 border-gray-200" />
          <Text className="text-muted text-xs">Acme</Text>
        </Container>
      </Body>
    </Tailwind>
  </Html>
)
