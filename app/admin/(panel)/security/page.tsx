import { cookies } from "next/headers"
import { SecurityPanel } from "@/components/admin/security-panel"
import { listAudit } from "@/lib/auth/audit"
import { totpEnabled } from "@/lib/auth/credentials"
import { listSessions, SESSION_COOKIE } from "@/lib/auth/session"

export default async function SecurityPage() {
  const store = await cookies()
  const sessions = listSessions(store.get(SESSION_COOKIE)?.value ?? "")
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-2xl">Security</h1>
      <SecurityPanel totpOn={totpEnabled()} sessions={sessions} audit={listAudit(50)} />
    </div>
  )
}
