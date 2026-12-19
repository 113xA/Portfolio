import { describe, expect, it } from 'vitest'
import { isLocale, localeFromVisitor, negotiateLocale, switchLocalePath } from '@/lib/i18n'

describe('negotiateLocale', () => {
  it('falls back to French without a header', () => {
    expect(negotiateLocale(null)).toBe('fr')
    expect(negotiateLocale('')).toBe('fr')
  })

  it('picks the highest weighted language we speak', () => {
    expect(negotiateLocale('de-DE,de;q=0.9,en;q=0.8,fr;q=0.5')).toBe('en')
    expect(negotiateLocale('en-GB;q=0.9,fr-BE;q=0.95')).toBe('fr')
    expect(negotiateLocale('nl-BE,fr-BE;q=0.8,en;q=0.7')).toBe('fr')
  })

  it('keeps header order on equal weights', () => {
    expect(negotiateLocale('en,fr')).toBe('en')
    expect(negotiateLocale('fr,en')).toBe('fr')
  })

  it('ignores languages refused with q=0 and junk weights', () => {
    expect(negotiateLocale('en;q=0,fr;q=0.1')).toBe('fr')
    expect(negotiateLocale('en;q=abc')).toBe('fr')
  })

  it('falls back to French when nothing matches', () => {
    expect(negotiateLocale('ja,zh;q=0.8')).toBe('fr')
  })
})

describe('switchLocalePath', () => {
  it('swaps an existing prefix and keeps the rest', () => {
    expect(switchLocalePath('/fr/axiom', 'en')).toBe('/en/axiom')
    expect(switchLocalePath('/en', 'fr')).toBe('/fr')
  })

  it('adds a prefix when there is none', () => {
    expect(switchLocalePath('/', 'en')).toBe('/en')
    expect(switchLocalePath('/ingenieur', 'fr')).toBe('/fr/ingenieur')
  })
})

describe('isLocale', () => {
  it('accepts only the two languages', () => {
    expect(isLocale('fr')).toBe(true)
    expect(isLocale('en')).toBe(true)
    expect(isLocale('de')).toBe(false)
    expect(isLocale(undefined)).toBe(false)
  })
})

describe('localeFromVisitor', () => {
  it('speaks French in French-speaking countries', () => {
    expect(localeFromVisitor('BE', 'en')).toBe('fr')
    expect(localeFromVisitor('fr', null)).toBe('fr')
  })

  it('speaks English everywhere else', () => {
    expect(localeFromVisitor('DE', 'fr')).toBe('en')
    expect(localeFromVisitor('US', null)).toBe('en')
  })

  it('falls back to the browser without a country', () => {
    expect(localeFromVisitor(null, 'en-US,en;q=0.9')).toBe('en')
    expect(localeFromVisitor('', 'fr')).toBe('fr')
    expect(localeFromVisitor('XX1', 'en')).toBe('en')
  })
})
