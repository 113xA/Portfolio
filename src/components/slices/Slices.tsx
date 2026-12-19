import styles from './slices.module.css'

/** A small monolith of slices that slide in one by one, the home scene's echo in CSS. */
export function Slices({ count = 14, className }: { count?: number; className?: string }) {
  return (
    <div className={`${styles.stack} ${className ?? ''}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ '--i': i, '--side': i % 2 ? 1 : -1 } as React.CSSProperties} />
      ))}
    </div>
  )
}
