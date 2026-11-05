import { draftMode } from "next/headers"
import type { ContentMap } from "@/content/types"
import { DOCUMENTS, type DocumentId } from "@/content/schema"
import type { Locale } from "@/lib/i18n"
import { localize } from "./fields"
import { getDraft, getPublished } from "./store"

/** Content for public pages. Shows drafts only inside an authenticated preview. */
export async function getContent<K extends DocumentId>(id: K, locale: Locale): Promise<ContentMap[K]> {
  const { isEnabled } = await draftMode()
  const data = isEnabled ? getDraft(id) : getPublished(id)
  return localize<ContentMap[K]>(DOCUMENTS[id].fields, data, locale)
}
