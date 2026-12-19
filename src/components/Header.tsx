'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { switchLocalePath, type Locale } from '@/lib/i18n'
import { Scramble } from './Scramble'
import styles from './header.module.css'

type Labels = { ingenieur: string; axiom: string; contact: string; menu: string; close: string; theme: string }

export function Header({ locale, labels }: { locale: Locale; labels: Labels }) {
  const pathname = usePathname() ?? `/${locale}`
  const [hidden, setHidden] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const other: Locale = locale === 'fr' ? 'en' : 'fr'
  const links = [
    { href: `/${locale}/ingenieur`, label: labels.ingenieur, glyphs: 'math' as const },
    { href: `/${locale}/axiom`, label: labels.axiom, glyphs: 'hard' as const },
    { href: `/${locale}/axiom#booking`, label: labels.contact, glyphs: 'math' as const },
  ]

  useEffect(() => {
    let last = scrollY
    const onScroll = () => {
      const y = scrollY
      setHidden(y > last && y > 160)
      last = y
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    dialog.current?.close()
  }, [pathname])

  // Safety net for pages where the inline theme script could not run (the 404 of an unknown path).
  useEffect(() => {
    const root = document.documentElement
    if (root.dataset.theme) return
    let own: string | null = null
    try {
      own = sessionStorage.getItem('theme')
    } catch {}
    root.dataset.theme = own === 'light' || own === 'dark' ? own : matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
    dispatchEvent(new Event('themechange'))
  }, [])

  const toggleTheme = () => {
    const root = document.documentElement
    const next = root.dataset.theme === 'light' ? 'dark' : 'light'
    root.dataset.theme = next
    try {
      sessionStorage.setItem('theme', next)
    } catch {}
    dispatchEvent(new Event('themechange'))
  }

  const saveLocale = () => {
    document.cookie = `locale=${other}; path=/; max-age=31536000; samesite=lax`
  }

  const openMenu = () => {
    dialog.current?.showModal()
    document.body.style.overflow = 'hidden'
  }
  const onClose = () => {
    document.body.style.overflow = ''
  }

  return (
    <header className={styles.header} data-hidden={hidden}>
      <Link href={`/${locale}`} className={styles.brand}>
        <Scramble text="A. Verrechia" />
      </Link>
      <nav className={styles.nav} aria-label="Principal">
        {links.map((l) => (
          <Link key={l.href} href={l.href} aria-current={pathname === l.href ? 'page' : undefined}>
            <Scramble text={l.label} glyphs={l.glyphs} />
          </Link>
        ))}
      </nav>
      <div className={styles.tools}>
        <Link href={switchLocalePath(pathname, other)} onClick={saveLocale} hrefLang={other} lang={other}>
          {other.toUpperCase()}
        </Link>
        <button type="button" onClick={toggleTheme} aria-label={labels.theme}>
          ◐
        </button>
        <button type="button" className={styles.menuButton} onClick={openMenu}>
          {labels.menu}
        </button>
      </div>
      <dialog ref={dialog} className={styles.sheet} onClose={onClose} aria-label={labels.menu}>
        <form method="dialog" className={styles.sheetTop}>
          <button type="submit">{labels.close}</button>
        </form>
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={() => dialog.current?.close()}>
                <Scramble text={l.label} glyphs={l.glyphs} onView />
              </Link>
            </li>
          ))}
        </ul>
      </dialog>
    </header>
  )
}
