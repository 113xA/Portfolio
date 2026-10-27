import { ImageResponse } from "next/og"

export const dynamic = "force-static"

export const alt = "Verrechia Alexandre — portfolio"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0a0a0a 0%, #171717 45%, #0c1222 100%)",
          padding: 72,
        }}
      >
        <div
          style={{
            fontSize: 64,
            fontWeight: 300,
            color: "#fafafa",
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
          }}
        >
          Verrechia Alexandre
        </div>
        <div
          style={{
            fontSize: 26,
            color: "#a3a3a3",
            marginTop: 20,
            fontWeight: 400,
            maxWidth: 880,
            lineHeight: 1.35,
          }}
        >
          Engineering student · Frog Tech · Axiom
        </div>
      </div>
    ),
    { ...size }
  )
}
