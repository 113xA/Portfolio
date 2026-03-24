import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Venture Lab & building OPUS",
  description:
    "Entrepreneurial journey through Venture Lab: validating OPUS as an AI-driven web studio, from customer discovery to execution and growth.",
  alternates: { canonical: "/venture-lab" },
  openGraph: {
    title: "Venture Lab & building OPUS",
    description:
      "Structured startup track turning OPUS from an idea into a serious studio — milestones, learnings, and vision.",
    url: "/venture-lab",
  },
  twitter: {
    title: "Venture Lab & building OPUS",
    description:
      "Structured startup track turning OPUS from an idea into a serious studio — milestones, learnings, and vision.",
  },
}

export default function VentureLabLayout({ children }: { children: React.ReactNode }) {
  return children
}
