import { notFound } from "next/navigation"
import { DocumentEditor } from "@/components/admin/document-editor"
import { DOCUMENTS } from "@/content/schema"
import { documentStatus, getDraft, isDocumentId, listVersions } from "@/lib/cms/store"

export default async function ContentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isDocumentId(id)) notFound()
  return (
    <DocumentEditor
      key={id}
      definition={DOCUMENTS[id]}
      initial={getDraft(id)}
      status={documentStatus(id)}
      versions={listVersions(id)}
    />
  )
}
