'use client'

import { useRouter } from 'next/navigation'
import { useId, useRef, useState, type FormEvent } from 'react'
import { bookingMailto, localToday, validateBooking, type BookingErrors, type BookingField, type BookingValues } from '@/lib/booking'
import styles from './booking.module.css'

export type BookingLabels = {
  title: string
  intro: string
  name: string
  email: string
  date: string
  place: string
  kind: string
  kinds: { value: string; label: string }[]
  message: string
  messageHint: string
  send: string
  sending: string
  subject: string
  errors: Record<BookingField, string> & { summary: string }
}

const FIELDS: BookingField[] = ['name', 'email', 'date', 'place', 'message']

/**
 * The booking request. Checked in the browser, then handed to the visitor's
 * own mail app: nothing is stored on a server until a backend exists.
 */
export function BookingForm({ to, thanksHref, labels }: { to: string; thanksHref: string; labels: BookingLabels }) {
  const router = useRouter()
  const id = useId()
  const summary = useRef<HTMLDivElement>(null)
  const [errors, setErrors] = useState<BookingErrors>({})
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)

  const read = (form: HTMLFormElement): BookingValues => {
    const d = new FormData(form)
    const get = (k: string) => String(d.get(k) ?? '')
    return { name: get('name'), email: get('email'), date: get('date'), place: get('place'), kind: get('kind'), message: get('message') }
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const values = read(form)
    const found = validateBooking(values, localToday())
    setErrors(found)
    setTried(true)
    const first = FIELDS.find((f) => found[f])
    if (first) {
      summary.current?.focus()
      return
    }
    setBusy(true)
    const kindLabel = labels.kinds.find((k) => k.value === values.kind)?.label ?? values.kind
    window.location.href = bookingMailto(values, to, labels.subject, kindLabel)
    window.setTimeout(() => router.push(thanksHref), 600)
  }

  // Once a first try has failed, errors clear as the visitor fixes them.
  const onInput = (e: FormEvent<HTMLFormElement>) => {
    if (!tried) return
    setErrors(validateBooking(read(e.currentTarget), localToday()))
  }

  const count = FIELDS.filter((f) => errors[f]).length
  const field = (name: BookingField, input: React.ReactNode, hint?: string) => (
    <div className={styles.field} data-invalid={!!errors[name]} data-wide={name === 'message'}>
      <label htmlFor={`${id}-${name}`}>{labels[name]}</label>
      {input}
      {errors[name] ? (
        <p id={`${id}-${name}-error`} className={styles.error}>
          {labels.errors[name]}
        </p>
      ) : hint ? (
        <p id={`${id}-${name}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  )
  const describe = (name: BookingField, hint?: boolean) => (errors[name] ? `${id}-${name}-error` : hint ? `${id}-${name}-hint` : undefined)

  return (
    <form className={styles.form} noValidate onSubmit={onSubmit} onInput={onInput} aria-labelledby={`${id}-title`}>
      <div className={styles.head}>
        <h3 id={`${id}-title`} className="label">
          {labels.title}
        </h3>
        <p className={styles.intro}>{labels.intro}</p>
      </div>
      <div ref={summary} tabIndex={-1} role="alert" className={styles.summary} data-on={count > 0}>
        {count > 0 ? `${labels.errors.summary} (${count})` : null}
      </div>
      {field(
        'name',
        <input id={`${id}-name`} name="name" autoComplete="organization" aria-invalid={!!errors.name} aria-describedby={describe('name')} />,
      )}
      {field(
        'email',
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} aria-describedby={describe('email')} />,
      )}
      {field('date', <input id={`${id}-date`} name="date" type="date" aria-invalid={!!errors.date} aria-describedby={describe('date')} />)}
      {field('place', <input id={`${id}-place`} name="place" autoComplete="address-level2" aria-invalid={!!errors.place} aria-describedby={describe('place')} />)}
      <div className={styles.field}>
        <label htmlFor={`${id}-kind`}>{labels.kind}</label>
        <select id={`${id}-kind`} name="kind" defaultValue={labels.kinds[0]?.value}>
          {labels.kinds.map((k) => (
            <option key={k.value} value={k.value}>
              {k.label}
            </option>
          ))}
        </select>
      </div>
      {field(
        'message',
        <textarea id={`${id}-message`} name="message" rows={5} aria-invalid={!!errors.message} aria-describedby={describe('message', true)} />,
        labels.messageHint,
      )}
      <button type="submit" className={styles.submit} disabled={busy} aria-busy={busy}>
        <span>{busy ? labels.sending : labels.send}</span>
        <span aria-hidden="true" className={styles.arrow}>
          →
        </span>
      </button>
    </form>
  )
}
