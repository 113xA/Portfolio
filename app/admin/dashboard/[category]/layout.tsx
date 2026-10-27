import { Suspense } from "react"
import type { Category } from "@/lib/database"

const CATEGORIES: Category[] = [
  "hub",
  "opus",
  "artist",
  "studies",
  "venture-lab",
  "parcours",
]

/** Pre-render admin category routes for static export (`out/` FTP builds). */
export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category }))
}

export default function AdminCategoryLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading…</div>}>
      {children}
    </Suspense>
  )
}
