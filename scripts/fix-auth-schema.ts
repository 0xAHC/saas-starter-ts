#!/usr/bin/env bun
/**
 * Post-processes src/db/auth-schema.ts after `better-auth generate` runs.
 *
 * Why this exists:
 *   The better-auth CLI respects `usePlural: true` (pluralizes table names)
 *   but always emits default snake_case column names in the Drizzle schema
 *   (e.g. `createdAt: timestamp("created_at")`). We want camelCase DB columns.
 *
 *   Rather than rewriting each snake_case string to camelCase, this script
 *   strips the column name argument entirely. Drizzle then falls back to the
 *   property key as the column name — which is already camelCase in the
 *   generated file (`createdAt`, `emailVerified`, `userId`, etc.).
 *
 *   Handles both shapes:
 *     text("created_at")              → text()
 *     varchar("foo", { length: 255 }) → varchar({ length: 255 })
 *
 * Idempotent: running twice is a no-op.
 */
export const TARGET = "src/db/auth-schema.ts"

// Drizzle pg column type functions whose first string arg is a column name.
// (pgTable, index, relations, etc. are intentionally excluded.)
const COL_TYPES = [
  "text",
  "varchar",
  "char",
  "timestamp",
  "timestamptz",
  "date",
  "time",
  "interval",
  "boolean",
  "integer",
  "bigint",
  "smallint",
  "serial",
  "bigserial",
  "smallserial",
  "numeric",
  "decimal",
  "real",
  "doublePrecision",
  "json",
  "jsonb",
  "uuid",
  "bytea",
  "inet",
  "cidr",
  "macaddr",
] as const

// Match `fn("name"` followed by either `, ` (more args) or `)` (no more args).
const pattern = new RegExp(
  `\\b(${COL_TYPES.join("|")})\\("[a-z][a-z0-9_]*"(,\\s*|\\))`,
  "g"
)

const before = await Bun.file(TARGET).text()
const after = before.replace(pattern, (_m, fn: string, trailing: string) =>
  trailing === ")" ? `${fn}()` : `${fn}(`
)

if (after === before) {
  console.log(`⏭  ${TARGET} column names already stripped, nothing to fix`)
} else {
  await Bun.write(TARGET, after)
  console.log(`✓  ${TARGET} column name args stripped`)
}
