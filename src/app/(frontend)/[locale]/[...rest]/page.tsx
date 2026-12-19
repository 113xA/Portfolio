import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

export const metadata: Metadata = { title: '404', robots: { index: false, follow: true } }

/** Any path under a language that no page claims gets the localized 404. */
export default function Rest() {
  notFound()
}
