import { notFound } from 'next/navigation'

/** Any path under a language that no page claims gets the localized 404. */
export default function Rest() {
  notFound()
}
