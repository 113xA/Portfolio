import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "113xA — Rawstyle producer & DJ",
  description:
    "113xA (Verrechia Alexandre): Belgian rawstyle producer and DJ — powerful kicks, emotional melodies, and high-energy hard dance releases.",
  alternates: { canonical: "/artist" },
  openGraph: {
    title: "113xA — Rawstyle producer & DJ",
    description:
      "Belgian rawstyle artist pushing hard dance with surgical sound design and uncompromising live energy.",
    url: "/artist",
  },
  twitter: {
    title: "113xA — Rawstyle producer & DJ",
    description:
      "Belgian rawstyle artist pushing hard dance with surgical sound design and uncompromising live energy.",
  },
}

export default function ArtistLayout({ children }: { children: React.ReactNode }) {
  return children
}
