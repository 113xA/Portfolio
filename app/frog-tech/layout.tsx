import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Frog Tech — implementing tech in organizations",
  description:
    "Member of Frog Tech, a Liège ASBL that helps small organizations adopt practical digital tools: web development, networks, helpdesk, training, and products like Frog SCM and My Frog Map.",
  alternates: { canonical: "/frog-tech" },
  openGraph: {
    title: "Frog Tech — implementing tech in organizations",
    description:
      "Liège nonprofit bringing useful digital tools to student groups and small organizations — web, helpdesk, training, and in-house products.",
    url: "/frog-tech",
  },
  twitter: {
    title: "Frog Tech — implementing tech in organizations",
    description:
      "Liège nonprofit bringing useful digital tools to student groups and small organizations — web, helpdesk, training, and in-house products.",
  },
}

export default function FrogTechLayout({ children }: { children: React.ReactNode }) {
  return children
}
