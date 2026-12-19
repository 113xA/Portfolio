import { describe, expect, it } from 'vitest'
import { scrambleFrame } from '@/lib/scramble'

const fixed = () => 0

describe('scrambleFrame', () => {
  it('returns the real text once finished', () => {
    expect(scrambleFrame('Axiom', 1, '#')).toBe('Axiom')
    expect(scrambleFrame('Axiom', 4, '#')).toBe('Axiom')
  })

  it('scrambles everything at the start but keeps spaces', () => {
    expect(scrambleFrame('ab cd', 0, '#', fixed)).toBe('## ##')
  })

  it('settles letters from the left as progress grows', () => {
    expect(scrambleFrame('abcd', 0.5, '#', fixed)).toBe('ab##')
  })

  it('keeps the length of text with accents', () => {
    expect([...scrambleFrame('Ingénieur', 0.3, '∂∇')].length).toBe(9)
  })
})
