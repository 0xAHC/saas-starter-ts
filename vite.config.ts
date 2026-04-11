import tailwindcss from "@tailwindcss/vite"
import { devtools } from "@tanstack/devtools-vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"
import tsconfigPaths from "vite-tsconfig-paths"

const config = defineConfig(({ mode }) => {
  // Load all .env vars (empty prefix) so we can project specific non-VITE_
  // vars into the client bundle. Only vars explicitly listed in `define`
  // below are exposed — secrets like BETTER_AUTH_SECRET stay server-only.
  const env = loadEnv(mode, process.cwd(), "")

  return {
    define: {
      "import.meta.env.BETTER_AUTH_URL": JSON.stringify(env.BETTER_AUTH_URL),
    },
    plugins: [
      devtools(),
      tsconfigPaths({ projects: ["./tsconfig.json"] }),
      tailwindcss(),
      tanstackStart(),
      viteReact(),
    ],
  }
})

export default config
