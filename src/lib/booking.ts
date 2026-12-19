export type BookingValues = { name: string; email: string; date: string; place: string; kind: string; message: string }
export type BookingField = Exclude<keyof BookingValues, 'kind'>
export type BookingErrors = Partial<Record<BookingField, true>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Checks a booking request. `today` is YYYY-MM-DD in the visitor's time zone. */
export function validateBooking(v: BookingValues, today: string): BookingErrors {
  const errors: BookingErrors = {}
  if (v.name.trim().length < 2) errors.name = true
  if (!EMAIL.test(v.email.trim())) errors.email = true
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date) || v.date < today) errors.date = true
  if (v.place.trim().length < 2) errors.place = true
  if (v.message.trim().length < 20) errors.message = true
  return errors
}

/** A mailto: link carrying the whole request, ready to send from the visitor's mail app. */
export function bookingMailto(v: BookingValues, to: string, subject: string, kindLabel: string): string {
  const lines = [v.message.trim(), '', '—', `${v.name.trim()} <${v.email.trim()}>`, `${v.date} · ${v.place.trim()} · ${kindLabel}`]
  const q = `subject=${encodeURIComponent(`${subject} · ${v.date} · ${v.place.trim()}`)}&body=${encodeURIComponent(lines.join('\n'))}`
  return `mailto:${to}?${q}`
}

/** Today's date as YYYY-MM-DD in local time. */
export function localToday(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
