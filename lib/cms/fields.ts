import { z, type ZodTypeAny } from "zod"
import type { Field } from "@/content/schema"
import type { Locale } from "@/lib/i18n"

const MAX_TEXT = 20_000

/** Internal path, http(s) address or nothing. Blocks javascript: and similar schemes. */
const safeLink = z
  .string()
  .max(2000)
  .refine((value) => value === "" || /^(https?:\/\/|\/(?!\/))/.test(value), "Must be a full web address or a path starting with /")

const emailOrEmpty = z.union([z.literal(""), z.string().email().max(320)])
const slugOrEmpty = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$|^$/, "Lowercase letters, numbers and hyphens only")

function fieldValidator(field: Field): ZodTypeAny {
  switch (field.kind) {
    case "text":
    case "textarea": {
      const base = z.string().max(MAX_TEXT)
      return field.translated ? z.object({ en: base, fr: base }) : base
    }
    case "strings": {
      // Blank lines and stray spaces from the one-per-line editor are cleaned up on save.
      const base = z
        .array(z.string().max(500))
        .max(200)
        .transform((items) => items.map((item) => item.trim()).filter(Boolean))
      return field.translated ? z.object({ en: base, fr: base }) : base
    }
    case "url":
    case "image":
    case "file":
      return safeLink
    case "email":
      return emailOrEmpty
    case "slug":
      return slugOrEmpty
    case "list":
      return z.array(fieldsValidator(field.fields)).max(300)
  }
}

export function fieldsValidator(fields: Field[]) {
  return z.object(Object.fromEntries(fields.map((field) => [field.key, fieldValidator(field)])))
}

function emptyValue(field: Field): unknown {
  switch (field.kind) {
    case "text":
    case "textarea":
      return field.translated ? { en: "", fr: "" } : ""
    case "strings":
      return field.translated ? { en: [], fr: [] } : []
    case "list":
      return []
    default:
      return ""
  }
}

/** Fills in fields added to the schema after a document was last saved. */
export function normalize(
  fields: Field[],
  stored: Record<string, unknown> | undefined,
  defaults: Record<string, unknown> | undefined
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const field of fields) {
    const value = stored?.[field.key] ?? defaults?.[field.key] ?? emptyValue(field)
    out[field.key] =
      field.kind === "list" && Array.isArray(value)
        ? value.map((item) => normalize(field.fields, item as Record<string, unknown>, undefined))
        : value
  }
  return out
}

function pick<V>(value: { en: V; fr: V }, locale: Locale): V {
  const chosen = value[locale]
  const empty = chosen === "" || (Array.isArray(chosen) && chosen.length === 0)
  return empty ? value.en : chosen
}

/** Resolves translated fields to one language; an empty French value falls back to English. */
export function localize<T>(fields: Field[], data: Record<string, unknown>, locale: Locale): T {
  const out: Record<string, unknown> = {}
  for (const field of fields) {
    const value = data[field.key]
    if (field.kind === "list") {
      out[field.key] = (value as Record<string, unknown>[]).map((item) =>
        localize(field.fields, item, locale)
      )
    } else if ((field.kind === "text" || field.kind === "textarea" || field.kind === "strings") && field.translated) {
      out[field.key] = pick(value as { en: never; fr: never }, locale)
    } else {
      out[field.key] = value
    }
  }
  return out as T
}
