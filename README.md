# SaaS Starter TS

A production-ready SaaS starter built on TanStack Start. Drop-in auth, transactional email, file storage, image processing, and a full component library — so you can skip the plumbing and start building your product.

## What's included

- **Framework** — TanStack Start (SSR + file-based routing on Vite + React 19)
- **Runtime & package manager** — Bun
- **Database** — PostgreSQL via Drizzle ORM (`drizzle-orm/bun-sql`)
- **Auth** — better-auth with email/password, email verification, password reset, and Turnstile bot protection on password-reset requests
- **Email** — Nodemailer + AWS SES v2 with React Email templates
- **Storage** — Cloudflare R2 via Bun's native `S3Client`
- **Image processing** — sharp (resize + format conversion, uploads to R2)
- **UI** — CossUI (shadcn registry on Base UI primitives), Tailwind CSS v4, 57 pre-installed components
- **Forms** — `@tanstack/react-form` + Zod via Standard Schema
- **Tooling** — Ultracite (oxlint + oxfmt), Vitest + jsdom

## Getting started

```bash
bun install
cp .env.example .env   # then fill in secrets
bun run db:push         # sync schema to your dev database
bun run dev             # http://localhost:3000
```

## Commands

- `bun run dev` — dev server on port 3000
- `bun run build` — production build
- `bun run preview` — preview the production build
- `bun run test` — run Vitest
- `bun run fix` — lint, format, and type check
- `bun run auth:generate` — regenerate `src/db/auth-schema.ts` from the better-auth config
- `bun run db:push` — sync schema directly (dev iteration)
- `bun run db:generate` — create a migration SQL file
- `bun run db:migrate` — apply pending migrations

## Rebranding

The template ships with `Acme` as a placeholder brand. To rebrand:

1. Search for `Acme` across the repo and replace with your app name
2. Update `src/lib/seo.ts` — `SITE_NAME` and `DEFAULT_DESCRIPTION`
3. Update `src/lib/auth.ts` — `appName` and email subjects
4. Update `src/components/site-layout.tsx` — header logo, icon (currently `Zap` from `lucide-react`), footer
5. Update `src/emails/email-layout.tsx`, `verification.tsx`, `password-reset.tsx`
6. Update `src/routes/index.tsx`, `about.tsx` — page copy and SEO
7. Update `package.json#name` and `.cta.json#projectName`
8. Update `.env.example` — database name, `EMAIL_FROM`, R2 bucket
9. Swap `public/favicon.ico`, `logo192.png`, `logo512.png`, and `public/manifest.json`

## Project layout

```
src/
├── components/      shared components + UI primitives (CossUI)
├── db/              Drizzle client, schema, helpers, generated auth-schema
├── emails/          React Email templates (server-rendered)
├── hooks/           reusable React hooks
├── lib/             auth, mail, storage, images, seo, utils
└── routes/          file-based routes (TanStack Router)
```

See `CLAUDE.md` for deeper stack, standards, and architecture notes.
