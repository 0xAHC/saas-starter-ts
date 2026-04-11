import type { ErrorComponentProps } from "@tanstack/react-router"
import { Link } from "@tanstack/react-router"
import { TriangleAlert } from "lucide-react"

import { Button } from "#/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "#/components/ui/empty"

export const ErrorPage = ({ error, reset }: ErrorComponentProps) => (
  <Empty>
    <EmptyHeader>
      <EmptyMedia>
        <TriangleAlert className="text-destructive size-12" />
      </EmptyMedia>
      <EmptyTitle>Something went wrong</EmptyTitle>
      <EmptyDescription>
        {error.message || "An unexpected error occurred."}
      </EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <div className="flex gap-2">
        <Button variant="outline" onClick={reset}>
          Try again
        </Button>
        <Button render={<Link to="/" />}>Back to home</Button>
      </div>
    </EmptyContent>
  </Empty>
)
