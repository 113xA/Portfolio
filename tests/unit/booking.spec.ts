import { describe, expect, it } from 'vitest'
import { bookingMailto, localToday, validateBooking, type BookingValues } from '@/lib/booking'

const ok: BookingValues = {
  name: 'Club Example',
  email: 'promo@example.com',
  date: '2027-03-12',
  place: 'Liège',
  kind: 'club',
  message: 'Set de 60 minutes, 01:00 à 02:00, platines CDJ-3000.',
}

describe('validateBooking', () => {
  it('accepts a complete request', () => {
    expect(validateBooking(ok, '2026-12-19')).toEqual({})
  })

  it('flags each missing or wrong field', () => {
    const bad = { ...ok, name: ' ', email: 'nope@', date: '2026-01-01', place: '', message: 'trop court' }
    expect(validateBooking(bad, '2026-12-19')).toEqual({ name: true, email: true, date: true, place: true, message: true })
  })

  it('accepts an event today', () => {
    expect(validateBooking({ ...ok, date: '2026-12-19' }, '2026-12-19').date).toBeUndefined()
  })
})

describe('bookingMailto', () => {
  it('puts the whole request in the mail', () => {
    const url = bookingMailto(ok, 'a@b.be', 'Booking Axiom', 'Club')
    expect(url.startsWith('mailto:a@b.be?subject=')).toBe(true)
    const body = decodeURIComponent(url.split('&body=')[1])
    expect(body).toContain('Club Example <promo@example.com>')
    expect(body).toContain('2027-03-12 · Liège · Club')
  })
})

describe('localToday', () => {
  it('formats a local date', () => {
    expect(localToday(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})
