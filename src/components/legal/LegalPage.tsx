import { Reveal } from '@/components/Reveal'
import { Scramble } from '@/components/Scramble'
import type { Locale } from '@/lib/i18n'
import styles from './legal.module.css'

type Section = { title: Record<Locale, string>; body: Record<Locale, string>[] }

/** A plain text page (privacy, legal notice) in the site's editorial layout. */
export function LegalPage({ locale, n, title, updated, sections }: { locale: Locale; n: string; title: string; updated?: string; sections: Section[] }) {
  return (
    <article className={styles.page}>
      <header className={styles.top}>
        <p className="label">{n}</p>
        <Scramble as="h1" text={title} className={styles.title} onView />
        {updated ? <p className={styles.updated}>{updated}</p> : null}
      </header>
      {sections.map((s, i) => (
        <section key={i} className={styles.row} aria-labelledby={`s${i}`}>
          <h2 id={`s${i}`} className={styles.h2}>
            <span className={styles.n}>{String(i + 1).padStart(2, '0')}</span>
            {s.title[locale]}
          </h2>
          <Reveal>
            <div className={styles.body}>
              {s.body.map((b, j) => (
                <p key={j}>{b[locale]}</p>
              ))}
            </div>
          </Reveal>
        </section>
      ))}
    </article>
  )
}
