import { Link, useNavigate } from "@tanstack/react-router"
import { LayoutDashboard, LogOut, Zap } from "lucide-react"

import { Avatar, AvatarFallback } from "#/components/ui/avatar"
import { Button } from "#/components/ui/button"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "#/components/ui/menu"
import { Separator } from "#/components/ui/separator"
import { Skeleton } from "#/components/ui/skeleton"
import { AnchoredToastProvider, ToastProvider } from "#/components/ui/toast"
import { authClient } from "#/lib/auth-client"

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

const UserMenu = ({ user }: { user: { name: string } | null }) => {
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await authClient.signOut()
    await navigate({ to: "/" })
  }

  if (!user) {
    return (
      <Button
        variant="outline"
        size="sm"
        render={<Link to="/sign-in" search={{ redirect: "/" }} />}
      >
        Sign in
      </Button>
    )
  }

  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="ghost" size="sm" className="gap-2 px-2" />}
      >
        <Avatar className="size-6">
          <AvatarFallback className="text-[10px]">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        {user.name}
      </MenuTrigger>
      <MenuPopup align="end">
        <MenuItem className="cursor-pointer" render={<Link to="/dashboard" />}>
          <LayoutDashboard className="size-4" />
          Dashboard
        </MenuItem>
        <MenuSeparator />
        <MenuItem className="cursor-pointer" onClick={handleSignOut}>
          <LogOut className="size-4" />
          Sign out
        </MenuItem>
      </MenuPopup>
    </Menu>
  )
}

const HeaderNav = () => {
  const { data, isPending } = authClient.useSession()

  return (
    <nav className="flex items-center gap-1">
      <Button variant="ghost" size="sm" render={<Link to="/" />}>
        Home
      </Button>
      <Button variant="ghost" size="sm" render={<Link to="/about" />}>
        About
      </Button>
      <Separator orientation="vertical" className="mx-1 h-5" />
      {isPending ? (
        <Skeleton className="h-8 w-20 rounded-lg" />
      ) : (
        <UserMenu user={data?.user ?? null} />
      )}
    </nav>
  )
}

export const SiteLayout = ({ children }: { children: React.ReactNode }) => (
  <ToastProvider>
    <AnchoredToastProvider>
      <div className="flex min-h-screen flex-col">
        <header className="border-border bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 border-b backdrop-blur">
          <div className="container mx-auto flex h-14 items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Zap className="text-primary size-5" />
              <span className="font-heading text-lg font-semibold tracking-tight">
                Acme
              </span>
            </Link>

            <HeaderNav />
          </div>
        </header>

        <main className="container mx-auto flex-1 py-8">{children}</main>

        <footer className="border-border border-t">
          <div className="text-muted-foreground container mx-auto flex flex-col items-center gap-4 py-8 text-sm sm:flex-row sm:justify-between">
            <p>&copy; {new Date().getFullYear()} Acme. All rights reserved.</p>
            <nav className="flex gap-4">
              <Link to="/about" className="hover:text-foreground">
                About
              </Link>
            </nav>
          </div>
        </footer>
      </div>
    </AnchoredToastProvider>
  </ToastProvider>
)
