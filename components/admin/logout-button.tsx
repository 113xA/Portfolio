"use client"

export function LogoutButton() {
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" })
    window.location.assign("/admin/login")
  }
  return (
    <button type="button" onClick={logout} className="admin-nav-link text-left">
      Log out
    </button>
  )
}
