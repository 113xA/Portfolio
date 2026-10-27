import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Parcours — journey & experience",
  description:
    "Full journey from mathematics and engineering to music and Frog Tech: education, skills, experience, and what Verrechia Alexandre brings to ambitious web projects.",
  alternates: { canonical: "/parcours" },
  openGraph: {
    title: "Parcours — journey & experience",
    description:
      "Parcours across engineering, entrepreneurship, and creative work — the path behind the portfolio.",
    url: "/parcours",
  },
  twitter: {
    title: "Parcours — journey & experience",
    description:
      "Parcours across engineering, entrepreneurship, and creative work — the path behind the portfolio.",
  },
}

export default function ParcoursLayout({ children }: { children: React.ReactNode }) {
  return children
}
