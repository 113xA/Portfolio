import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { RecordWall } from '@/components/RecordWall'
import { Reveal } from '@/components/Reveal'
import { Rift } from '@/components/Rift'
import { Scramble } from '@/components/Scramble'
import { StickyCta } from '@/components/StickyCta'
import { BookingForm } from '@/components/booking/BookingForm'
import { axiom, booking, links, tracks, ui } from '@/content/site'
import { isLocale } from '@/lib/i18n'
import { shareMeta } from '@/lib/meta'
import styles from './axiom.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return {
    title: 'Axiom',
    description: axiom.lede[locale],
    alternates: { canonical: `/${locale}/axiom`, languages: { fr: '/fr/axiom', en: '/en/axiom' } },
    ...shareMeta(locale, '/axiom', 'Axiom · Rawstyle', axiom.lede[locale], 'axiom'),
  }
}

export default async function Axiom({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <div>
      <Rift hint={axiom.riftHint[locale]}>
        <h1 className={styles.mark}>
          <Image className="only-dark" src="/brand/axiom-white.svg" alt="Axiom" width={1200} height={300} priority />
          <Image className="only-light" src="/brand/axiom-black.svg" alt="Axiom" width={1200} height={300} priority />
        </h1>
      </Rift>

      <section className={styles.intro}>
        <p className="label">02 · Rawstyle</p>
        <Reveal>
          <p className={styles.lede}>{axiom.lede[locale]}</p>
        </Reveal>
      </section>

      <section className={styles.block} aria-labelledby="mur">
        <div className={styles.head}>
          <Scramble as="h2" id="mur" text={axiom.wallTitle[locale]} glyphs="hard" className={styles.h2} onView />
          <span className="label">{axiom.wallHint[locale]}</span>
        </div>
        <RecordWall
          tracks={tracks}
          soundcloud={links.soundcloud}
          labels={{
            unreleased: axiom.unreleased,
            extract: axiom.extract[locale],
            soon: axiom.soon[locale],
            play: axiom.play[locale],
            pause: axiom.pause[locale],
            idle: axiom.idle[locale],
            soundcloudOnly: axiom.soundcloudOnly[locale],
            listenOn: axiom.listenOn[locale],
            sleeve: axiom.sleeve[locale],
            loading: ui.loading[locale],
          }}
        />
      </section>

      <section id="booking" className={styles.booking} aria-labelledby="booking-title">
        <Scramble as="h2" id="booking-title" text={axiom.booking[locale]} glyphs="hard" className={styles.big} onView />
        <p className={styles.text}>{axiom.bookingText[locale]}</p>
        <div className={styles.ctas}>
          <a className={styles.cta} href={`mailto:${links.email}?subject=${encodeURIComponent(booking.subject[locale])}`}>
            {links.email}
          </a>
          <a className={styles.cta} data-ghost="true" href={links.instagram} target="_blank" rel="noreferrer">
            {axiom.dm[locale]} ↗
          </a>
          <a className={styles.cta} data-ghost="true" href={links.soundcloud} target="_blank" rel="noreferrer">
            SoundCloud ↗
          </a>
        </div>
        <BookingForm
          to={links.email}
          thanksHref={`/${locale}/merci`}
          labels={{
            title: booking.formTitle[locale],
            intro: booking.intro[locale],
            name: booking.name[locale],
            email: booking.email[locale],
            date: booking.date[locale],
            place: booking.place[locale],
            kind: booking.kind[locale],
            kinds: Object.entries(booking.kinds).map(([value, l]) => ({ value, label: l[locale] })),
            message: booking.message[locale],
            messageHint: booking.messageHint[locale],
            send: booking.send[locale],
            sending: booking.sending[locale],
            subject: booking.subject[locale],
            errors: {
              summary: booking.errors.summary[locale],
              name: booking.errors.name[locale],
              email: booking.errors.email[locale],
              date: booking.errors.date[locale],
              place: booking.errors.place[locale],
              message: booking.errors.message[locale],
            },
          }}
        />
      </section>
      <StickyCta href="#booking" label={booking.sticky[locale]} target="booking" />
    </div>
  )
}
