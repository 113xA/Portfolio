import { Archivo, Newsreader, Schibsted_Grotesk } from "next/font/google"

const body = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-body" })
const display = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-display",
})
// Only the Axiom pages use it, so it isn't preloaded everywhere.
const axiom = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  preload: false,
  variable: "--font-axiom",
})

export const fontClasses = `${body.variable} ${display.variable} ${axiom.variable}`
