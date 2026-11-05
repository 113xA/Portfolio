import { notFound } from "next/navigation"

/** Sends every unknown address to the localized not-found page. */
export default function CatchAll() {
  notFound()
}
