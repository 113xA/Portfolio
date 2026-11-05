import { OrbitalCanvas } from "./orbital-canvas"

/** Fig. 1. The still images only load when JavaScript is off. */
export function Orbital({ alt }: { alt: string }) {
  return (
    <div className="orbital">
      <OrbitalCanvas label={alt} />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/figures/orbital-dark.webp" alt={alt} width={900} height={900} className="orbital-still orbital-still-dark" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/figures/orbital-light.webp" alt="" width={900} height={900} className="orbital-still orbital-still-light" />
      </noscript>
    </div>
  )
}
