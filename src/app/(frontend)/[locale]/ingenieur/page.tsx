import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Reveal } from '@/components/Reveal'
import { Scramble } from '@/components/Scramble'
import { StickyCta } from '@/components/StickyCta'
import { WarpedGrid } from '@/components/WarpedGrid'
import { contactCta, ingenieur, links, past, projects } from '@/content/site'
import { isLocale } from '@/lib/i18n'
import { shareMeta } from '@/lib/meta'
import styles from './ingenieur.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return {
    title: ingenieur.title[locale],
    description: ingenieur.lede[locale],
    alternates: { canonical: `/${locale}/ingenieur`, languages: { fr: '/fr/ingenieur', en: '/en/ingenieur' } },
    ...shareMeta(locale, '/ingenieur', `${ingenieur.title[locale]} · Alexandre Verrechia`, ingenieur.lede[locale], 'ingenieur'),
  }
}

export default async function Ingenieur({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <>
      <header className={styles.top}>
        <WarpedGrid className={styles.grid} />
        <p className="label">01 · {locale === 'fr' ? 'Ingénierie, données' : 'Engineering, data'}</p>
        <Scramble as="h1" text={ingenieur.title[locale]} glyphs="math" className={styles.title} onView />
        <p className={styles.lede}>{ingenieur.lede[locale]}</p>
        <p className={styles.ctas}>
          <a className={styles.cta} href={`mailto:${links.email}`}>
            {contactCta.ingenieur[locale]} →
          </a>
          <a className={styles.cta} data-ghost="true" href={links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
        </p>
      </header>

      <section className={styles.block} aria-labelledby="projets">
        <h2 id="projets" className="label">
          {ingenieur.projectsTitle[locale]}
        </h2>
        <ol className={styles.list}>
          {projects.map((p, i) => (
            <li key={p.slug}>
              <Reveal delay={i * 60}>
                <article className={styles.row}>
                  <span className={styles.n}>{String(i + 1).padStart(2, '0')}</span>
                  <h3 className={styles.name}>
                    {p.href ? (
                      <a href={p.href} target="_blank" rel="noreferrer">
                        {p.title} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      p.title
                    )}
                  </h3>
                  <p className={styles.summary}>{p.summary[locale]}</p>
                  <p className={styles.meta}>
                    <span>{p.kind[locale]}</span>
                    <span>{p.stack}</span>
                  </p>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.block} aria-labelledby="avant">
        <h2 id="avant" className="label">
          {ingenieur.pastTitle[locale]}
        </h2>
        <ul className={styles.past}>
          {past.map((p) => (
            <li key={p.name}>
              <Reveal>
                <span className={styles.pastName}>{p.name}</span>
                <span className="label">{p.what[locale]}</span>
              </Reveal>
            </li>
          ))}
        </ul>
        <p id="liens" className={styles.more}>
          <a href={`mailto:${links.email}`}>{links.email}</a>
          <a href={links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
          <a href={links.github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        </p>
      </section>
      <StickyCta href={`mailto:${links.email}`} label={contactCta.ingenieur[locale]} target="liens" />
    </>
  )
}
