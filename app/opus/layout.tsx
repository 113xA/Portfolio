import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "OPUS — AI-driven web studio",
  description:
    "OPUS crafts digital experiences for complex web applications: custom development, design, strategy, and emerging technology — co-founded by Verrechia Alexandre.",
  alternates: { canonical: "/opus" },
  openGraph: {
    title: "OPUS — AI-driven web studio",
    description:
      "Web design and engineering studio building immersive, high-end web applications with AI-assisted workflows.",
    url: "/opus",
  },
  twitter: {
    title: "OPUS — AI-driven web studio",
    description:
      "Web design and engineering studio building immersive, high-end web applications with AI-assisted workflows.",
  },
}

export default function OpusLayout({ children }: { children: React.ReactNode }) {
  return children
}
