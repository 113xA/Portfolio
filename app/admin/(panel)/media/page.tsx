import { MediaLibrary } from "@/components/admin/media-library"
import { listMedia } from "@/lib/cms/media"

export default function MediaPage() {
  return (
    <div className="max-w-5xl">
      <h1 className="mb-6 text-2xl">Media</h1>
      <MediaLibrary initial={listMedia()} />
    </div>
  )
}
