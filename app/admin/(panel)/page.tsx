import Link from "next/link"
import { DOCUMENT_IDS, DOCUMENTS } from "@/content/schema"
import { documentStatus } from "@/lib/cms/store"

export default function DashboardPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-2xl">Content</h1>
      <ul className="divide-y divide-border border-y border-border">
        {DOCUMENT_IDS.map((id) => {
          const status = documentStatus(id)
          return (
            <li key={id}>
              <Link href={`/admin/content/${id}`} className="flex items-baseline justify-between gap-4 py-3 hover:opacity-80">
                <span>
                  <span className="block">{DOCUMENTS[id].title}</span>
                  <span className="block text-sm text-muted-foreground">{DOCUMENTS[id].description}</span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {status.hasDraft ? "Unpublished changes" : status.publishedAt ? "Published" : "Default content"}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
