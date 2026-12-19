import type { Locale } from '@/lib/i18n'

/**
 * Starting content. It moves into Payload collections in the next step;
 * until then, every text here is a draft for Alexandre to review.
 */
type T = Record<Locale, string>
const t = (fr: string, en: string): T => ({ fr, en })

export const ui = {
  skip: t('Aller au contenu', 'Skip to content'),
  nav: {
    ingenieur: t('Ingénieur', 'Engineer'),
    axiom: t('Axiom', 'Axiom'),
    contact: t('Contact', 'Contact'),
  },
  menu: t('Menu', 'Menu'),
  close: t('Fermer', 'Close'),
  theme: t('Changer de thème', 'Switch theme'),
  scroll: t('Défiler', 'Scroll'),
  heroHint: t('Cliquer pour briser le cristal', 'Click to shatter the crystal'),
  footer: t('Liège, Belgique', 'Liège, Belgium'),
  notFound: t('Cette page n’existe pas.', 'This page does not exist.'),
  backHome: t('Retour à l’accueil', 'Back home'),
}

export const home = {
  title: t('Alexandre Verrechia', 'Alexandre Verrechia'),
  description: t(
    'Ingénieur civil en formation à l’ULiège et producteur rawstyle sous le nom d’Axiom.',
    'Civil engineering student at ULiège, and rawstyle producer as Axiom.',
  ),
  doors: {
    ingenieur: t('Études, projets, Frog Tech', 'Studies, projects, Frog Tech'),
    axiom: t('Rawstyle, morceaux, booking', 'Rawstyle, tracks, booking'),
  },
}

export const ingenieur = {
  title: t('Ingénieur', 'Engineer'),
  lede: t(
    'Étudiant en 3e bachelier ingénieur civil à l’ULiège. Master en science des données dès 2027. Développeur chez Frog Tech, à Liège. Je cherche un stage de Master 2, à l’international.',
    'Third-year civil engineering student at ULiège. Master’s in data science from 2027. Developer at Frog Tech, in Liège. Looking for a Master’s internship, abroad.',
  ),
  projectsTitle: t('Projets', 'Projects'),
  pastTitle: t('Avant', 'Before'),
}

export type Project = { slug: string; title: string; summary: T; stack: string; kind: T; href?: string }

export const projects: Project[] = [
  {
    slug: 'assolement',
    title: 'Assolement 80 ha',
    summary: t(
      'Rotation des cultures d’une ferme de 80 ha, optimisée en nombres entiers.',
      'Crop rotation for an 80-hectare farm, solved as an integer program.',
    ),
    stack: 'Julia · JuMP · Gurobi',
    kind: t('Projet académique, ULiège', 'Academic project, ULiège'),
  },
  {
    slug: 'autotag',
    title: 'autotag',
    summary: t('Étiquette les métadonnées des morceaux avant un mix.', 'Tags track metadata before a DJ set.'),
    stack: 'Rust',
    kind: t('Outil personnel', 'Personal tool'),
    href: 'https://github.com/113xA/autotag',
  },
  {
    slug: 'bird-journal',
    title: 'Bird-Journal',
    summary: t('Carnet d’observation d’oiseaux.', 'A bird-watching journal.'),
    stack: 'TypeScript',
    kind: t('Application', 'App'),
    href: 'https://github.com/113xA/Bird-Journal',
  },
  {
    slug: 'eventchecker',
    title: 'EventChecker',
    summary: t('Extension pour cocher ses évènements Google Agenda. En cours.', 'Extension to tick off Google Calendar events. In progress.'),
    stack: 'JavaScript',
    kind: t('Extension', 'Extension'),
    href: 'https://github.com/113xA/EventChecker',
  },
  {
    slug: 'ia',
    title: 'IA',
    summary: t('Travaux d’intelligence artificielle de la formation.', 'Artificial intelligence coursework.'),
    stack: 'Python',
    kind: t('Projet académique', 'Academic project'),
    href: 'https://github.com/113xA/IA',
  },
]

export const past = [
  { name: 'VentureLab', what: t('Parcours entrepreneurial', 'Entrepreneurship programme') },
  { name: 'N-Hitec', what: t('Junior entreprise', 'Junior enterprise') },
  { name: 'Belenos', what: t('Junior entreprise', 'Junior enterprise') },
]

export const axiom = {
  title: 'Axiom',
  lede: t(
    'Rawstyle, made in Belgium. DJ et producteur autodidacte, basé à Liège. Tous les genres hard, sur CDJ et XDJ. Se déplace en train.',
    'Rawstyle, made in Belgium. Self-taught DJ and producer based in Liège. Every hard genre, on CDJ and XDJ. Travels by train.',
  ),
  wallTitle: t('Le mur', 'The wall'),
  wallHint: t('Choisir une pochette', 'Pick a sleeve'),
  unreleased: 'Unreleased',
  extract: t('extrait 30 s', '30 s preview'),
  soon: t('pochette à venir', 'sleeve coming'),
  listenOn: t('Écouter sur SoundCloud', 'Listen on SoundCloud'),
  riftHint: t('Défiler pour passer de l’autre côté', 'Scroll to cross over'),
  booking: t('Booker Axiom', 'Book Axiom'),
  bookingText: t(
    'Clubs, festivals, soirées étudiantes. Belgique et pays voisins, en train. Le promo set est envoyé sur demande.',
    'Clubs, festivals, student nights. Belgium and nearby countries, by train. The promo set is sent on request.',
  ),
  write: t('Écrire', 'Write'),
  dm: t('Message sur Instagram', 'Message on Instagram'),
  promo: t('Demander le promo set', 'Request the promo set'),
  play: t('Lecture', 'Play'),
  pause: t('Pause', 'Pause'),
  idle: t('Choisir un titre', 'Pick a track'),
  soundcloudOnly: t('Sur SoundCloud', 'On SoundCloud'),
}

export type Track = { slug: string; title: string; artists: string; cover?: string; audio?: string; unreleased?: boolean }

export const tracks: Track[] = [
  { slug: 'counting-days', title: 'Counting Days', artists: 'Axiom, Vivianity', cover: '/covers/counting-days.webp' },
  { slug: 'prison', title: 'Prison', artists: 'Axiom' },
  { slug: 'til-sunrise', title: 'Til Sunrise', artists: 'Vivianity, Axiom' },
  { slug: 'power', title: 'Power', artists: 'Axiom', cover: '/covers/power.webp', audio: '/audio/power-extrait.mp3', unreleased: true },
]

export const links = {
  github: 'https://github.com/113xA',
  linkedin: 'https://www.linkedin.com/in/alexverr/',
  soundcloud: 'https://soundcloud.com/axiom-raw',
  instagram: 'https://www.instagram.com/axiom.raw/',
}
