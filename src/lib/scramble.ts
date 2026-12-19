/**
 * One frame of the scramble effect: letters before the progress point are
 * final, the rest are random glyphs. Spaces stay spaces so words keep shape.
 */
export function scrambleFrame(text: string, progress: number, glyphs: string, random: () => number = Math.random): string {
  const p = Math.min(1, Math.max(0, progress))
  if (p >= 1) return text
  const chars = [...text]
  const settled = Math.floor(p * chars.length)
  const pool = [...glyphs]
  return chars.map((c, i) => (c === ' ' || i < settled ? c : pool[Math.floor(random() * pool.length)])).join('')
}
