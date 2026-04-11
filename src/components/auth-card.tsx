import { Card } from "#/components/ui/card"

export const AuthCard = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <Card className="w-full max-w-sm">{children}</Card>
  </div>
)
