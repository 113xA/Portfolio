import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Engineering studies at ULiège",
  description:
    "Engineering curriculum at Université de Liège: mathematics, physics, computer science, and how scientific rigor shapes complex web and software work.",
  alternates: { canonical: "/studies" },
  openGraph: {
    title: "Engineering studies at ULiège",
    description:
      "From analysis and mechanics to algorithms and AI — how ULiège engineering feeds into building robust digital products.",
    url: "/studies",
  },
  twitter: {
    title: "Engineering studies at ULiège",
    description:
      "From analysis and mechanics to algorithms and AI — how ULiège engineering feeds into building robust digital products.",
  },
}

export default function StudiesLayout({ children }: { children: React.ReactNode }) {
  return children
}
