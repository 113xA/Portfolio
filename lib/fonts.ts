import { Archivo, Newsreader } from "next/font/google"
import localFont from "next/font/local"

// A single cut (optical size 72, weight 300, Latin) of Newsreader made for the big titles.
// The full optical-size font is 130 KB; this is 19 KB. Newsreader is under the SIL OFL.
const display = localFont({
  src: "../app/fonts/newsreader-display-light.woff2",
  weight: "300",
  variable: "--font-display",
})
const text = Newsreader({ subsets: ["latin"], variable: "--font-text" })
// Only captions use italics, so a slow connection never waits for them.
const italic = Newsreader({
  subsets: ["latin"],
  style: "italic",
  preload: false,
  variable: "--font-italic",
})
// Only the Axiom pages use it, so it isn't preloaded everywhere.
const axiom = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  preload: false,
  variable: "--font-axiom",
})

export const fontClasses = `${display.variable} ${text.variable} ${italic.variable} ${axiom.variable}`
