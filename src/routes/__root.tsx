import { TanStackDevtools } from "@tanstack/react-devtools"
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"

import { NotFound } from "#/components/not-found"
import { SiteLayout } from "#/components/site-layout"
import { seo } from "#/lib/seo"

import appCss from "../styles.css?url"

const RootDocument = ({ children }: { children: React.ReactNode }) => (
  <html lang="en">
    <head>
      <HeadContent />
    </head>
    <body className="antialiased">
      {children}
      <TanStackDevtools
        config={{ position: "bottom-right" }}
        plugins={[
          {
            name: "Tanstack Router",
            render: <TanStackRouterDevtoolsPanel />,
          },
        ]}
      />
      <Scripts />
    </body>
  </html>
)

const RootLayout = () => (
  <SiteLayout>
    <Outlet />
  </SiteLayout>
)

export const Route = createRootRoute({
  component: RootLayout,
  head: () => {
    const base = seo()
    return {
      links: [
        ...base.links,
        { href: "/favicon.svg", rel: "icon", type: "image/svg+xml" },
        { href: "/favicon.ico", rel: "icon", type: "image/x-icon" },
        {
          href: "/apple-touch-icon.png",
          rel: "apple-touch-icon",
          sizes: "180x180",
        },
        { href: "/manifest.webmanifest", rel: "manifest" },
        { href: appCss, rel: "stylesheet" },
      ],
      meta: [
        { charSet: "utf-8" },
        { content: "width=device-width, initial-scale=1", name: "viewport" },
        ...base.meta,
      ],
    }
  },
  notFoundComponent: NotFound,
  shellComponent: RootDocument,
})
