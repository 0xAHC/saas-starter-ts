import { text } from "drizzle-orm/pg-core"
import { customAlphabet } from "nanoid"

/**
 * Base62 alphanumeric alphabet: 0-9, A-Z, a-z (62 chars).
 * Chosen over the default base64url alphabet because `-` and `_` break
 * browser double-click word-selection when copying IDs from logs or UIs.
 *
 * Length 16 → keyspace 62^16 ≈ 4.8×10^28, ~1% collision at ~31 trillion IDs.
 * Overkill for any realistic scale and shorter than the default 21.
 */
const BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"

export const nanoid = customAlphabet(BASE62, 16)

/**
 * Reusable primary key column with a base62 nanoid default.
 *
 * Drizzle's `$defaultFn` runs in JavaScript *before* the INSERT is issued,
 * so the ID is known client-side (no DB round-trip) and matches better-auth's
 * application-generated ID convention.
 *
 * Usage:
 *
 *   import { pgTable, text } from "drizzle-orm/pg-core"
 *   import { id } from "./helpers"
 *
 *   export const listings = pgTable("listings", {
 *     id: id(),
 *     title: text("title").notNull(),
 *   })
 */
export const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => nanoid())
