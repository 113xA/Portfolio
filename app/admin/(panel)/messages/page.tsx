import { MessagesList } from "@/components/admin/messages-list"
import { listMessages } from "@/lib/messages-store"

export default function MessagesPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-2xl">Messages</h1>
      <MessagesList initial={listMessages()} />
    </div>
  )
}
