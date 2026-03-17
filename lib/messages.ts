// Contact messages store using localStorage

export interface ContactMessage {
  id: string
  name: string
  email: string
  message: string
  timestamp: number
  read: boolean
}

const STORAGE_KEY = "portfolio-contact-messages"

export function getMessages(): ContactMessage[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return []
  try {
    return JSON.parse(stored) as ContactMessage[]
  } catch {
    return []
  }
}

export function addMessage(data: { name: string; email: string; message: string }): ContactMessage {
  const messages = getMessages()
  const newMessage: ContactMessage = {
    id: crypto.randomUUID(),
    name: data.name,
    email: data.email,
    message: data.message,
    timestamp: Date.now(),
    read: false,
  }
  messages.unshift(newMessage)
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
  }
  return newMessage
}

export function markAsRead(id: string): void {
  const messages = getMessages()
  const updated = messages.map((m) => (m.id === id ? { ...m, read: true } : m))
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }
}

export function markAllAsRead(): void {
  const messages = getMessages()
  const updated = messages.map((m) => ({ ...m, read: true }))
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }
}

export function deleteMessage(id: string): void {
  const messages = getMessages()
  const updated = messages.filter((m) => m.id !== id)
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }
}

export function getUnreadCount(): number {
  return getMessages().filter((m) => !m.read).length
}
