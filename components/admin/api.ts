/** Same text on server and browser, so hydration always matches. */
export function formatTime(time: number): string {
  return `${new Date(time).toISOString().slice(0, 16).replace("T", " ")} UTC`
}

type Result =
  | { ok: true; data: Record<string, unknown>; error: "" }
  | { ok: false; data: Record<string, unknown>; error: string }

/** Fetch wrapper for the admin API. Sends expired sessions back to the login page. */
export async function adminFetch(
  url: string,
  options: { method?: string; json?: unknown; body?: BodyInit } = {}
): Promise<Result> {
  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers: options.json !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: options.json !== undefined ? JSON.stringify(options.json) : options.body,
  }).catch(() => null)

  if (!response) return { ok: false, data: {}, error: "Couldn't reach the server." }
  if (response.status === 401) {
    window.location.assign("/admin/login")
    return { ok: false, data: {}, error: "Session expired." }
  }
  const data = ((await response.json().catch(() => ({}))) ?? {}) as Record<string, unknown>
  if (!response.ok) {
    return { ok: false, data, error: typeof data.error === "string" ? data.error : "Something went wrong." }
  }
  return { ok: true, data, error: "" }
}
