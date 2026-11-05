/** Fig. 0, on the not-found page: nothing here, measured carefully. */
export function ZeroAmplitude({ alt }: { alt: string }) {
  return (
    <svg viewBox="0 0 640 80" role="img" aria-label={alt} className="plot">
      <path d="M0.5 8V72H639.5" className="axis" />
      <path d="M0 40H640" pathLength={1} className="trace" />
    </svg>
  )
}
