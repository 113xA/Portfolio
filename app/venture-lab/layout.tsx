import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Venture Lab — entrepreneurial parcours",
  description:
    "Entrepreneurial journey through Venture Lab: customer discovery, execution, and the path toward contributing at Frog Tech.",
  alternates: { canonical: "/venture-lab" },
  openGraph: {
    title: "Venture Lab — entrepreneurial parcours",
    description:
      "Structured startup track — milestones, learnings, and the next chapter at Frog Tech.",
    url: "/venture-lab",
  },
  twitter: {
    title: "Venture Lab — entrepreneurial parcours",
    description:
      "Structured startup track — milestones, learnings, and the next chapter at Frog Tech.",
  },
}

export default function VentureLabLayout({ children }: { children: React.ReactNode }) {
  return children
}
