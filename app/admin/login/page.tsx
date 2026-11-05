import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { LoginForm } from "@/components/admin/login-form"
import { isConfigured, totpEnabled } from "@/lib/auth/credentials"
import { SESSION_COOKIE, validateSession } from "@/lib/auth/session"

export default async function LoginPage() {
  const store = await cookies()
  if (validateSession(store.get(SESSION_COOKIE)?.value)) redirect("/admin")

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <h1 className="mb-6 text-2xl">Admin</h1>
      {isConfigured() ? (
        <LoginForm askForCode={totpEnabled()} />
      ) : (
        <div className="space-y-3 text-sm">
          <p>The admin stays closed until a password is set.</p>
          <p>On the server, run:</p>
          <pre className="rounded border border-border bg-card p-3">npm run admin:set-password</pre>
        </div>
      )}
    </main>
  )
}
