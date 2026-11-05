import type { Metadata } from "next"
import { fontClasses } from "@/lib/fonts"
import "../globals.css"

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
}

export const dynamic = "force-dynamic"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${fontClasses}`} data-theme="hub">
      <body>
        <div className="admin min-h-dvh">{children}</div>
      </body>
    </html>
  )
}
