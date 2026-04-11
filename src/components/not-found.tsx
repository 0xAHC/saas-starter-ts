import { Link } from "@tanstack/react-router"
import { SearchX } from "lucide-react"

import { Button } from "#/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "#/components/ui/empty"

export const NotFound = () => (
  <Empty>
    <EmptyHeader>
      <EmptyMedia>
        <SearchX className="text-muted-foreground size-12" />
      </EmptyMedia>
      <EmptyTitle>Page not found</EmptyTitle>
      <EmptyDescription>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button render={<Link to="/" />}>Back to home</Button>
    </EmptyContent>
  </Empty>
)
