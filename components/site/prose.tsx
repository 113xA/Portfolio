import Image from "next/image"

/** Plain text from the CMS. Blank lines separate paragraphs; no HTML is ever rendered. */
export function Prose({ text, className }: { text: string; className?: string }) {
  if (!text) return null
  return (
    <div className={className}>
      {text.split(/\n\s*\n/).map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line">
          {paragraph}
        </p>
      ))}
    </div>
  )
}

/** A link that opens outside the site only when it really leaves the site. */
export function SmartLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  const external = /^https?:\/\//.test(href)
  return (
    <a href={href} className={className} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  )
}

/** Optimizes images stored on this site; full web addresses are shown as they are. */
export function CmsImage({
  src,
  alt,
  width,
  height,
  sizes,
  priority,
  className,
}: {
  src: string
  alt: string
  width: number
  height: number
  sizes: string
  priority?: boolean
  className?: string
}) {
  if (src.startsWith("/")) {
    return <Image src={src} alt={alt} width={width} height={height} sizes={sizes} priority={priority} className={className} />
  }
  // Remote addresses set in the CMS aren't known to the image optimizer.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={width} height={height} loading="lazy" className={className} />
}
