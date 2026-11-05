import Link from "next/link"
import { DOCUMENT_IDS, DOCUMENTS } from "@/content/schema"
import { LogoutButton } from "@/components/admin/logout-button"
import { requireSessionOrRedirect } from "@/lib/auth/guard"
import { unreadCount } from "@/lib/messages-store"

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireSessionOrRedirect()
  const unread = unreadCount()

  return (
    <div className="md:flex">
      <aside className="border-b border-border p-4 md:sticky md:top-0 md:h-dvh md:w-56 md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r">
        <Link href="/admin" className="mb-4 block font-medium">
          Admin
        </Link>
        <nav className="flex flex-wrap gap-x-3 gap-y-1 text-sm md:flex-col">
          <p className="mt-2 hidden text-xs text-muted-foreground md:block">Content</p>
          {DOCUMENT_IDS.map((id) => (
            <Link key={id} href={`/admin/content/${id}`} className="admin-nav-link">
              {DOCUMENTS[id].title}
            </Link>
          ))}
          <p className="mt-4 hidden text-xs text-muted-foreground md:block">Manage</p>
          <Link href="/admin/media" className="admin-nav-link">
            Media
          </Link>
          <Link href="/admin/messages" className="admin-nav-link">
            Messages{unread > 0 ? ` (${unread})` : ""}
          </Link>
          <Link href="/admin/security" className="admin-nav-link">
            Security
          </Link>
          <p className="mt-4 hidden text-xs text-muted-foreground md:block">Site</p>
          <a href="/" target="_blank" rel="noreferrer" className="admin-nav-link">
            View site
          </a>
          <LogoutButton />
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  )
}
