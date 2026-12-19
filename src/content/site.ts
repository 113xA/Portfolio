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
  enter: t('Entrer', 'Enter'),
  heroHint: t('Cliquer pour faire éclater le monolithe', 'Click to burst the monolith'),
  footer: t('Liège, Belgique', 'Liège, Belgium'),
  notFound: t('Cette page n’existe pas.', 'This page does not exist.'),
  notFoundText: t('Le lien est cassé, ou la page a été déplacée. Trois chemins restent ouverts.', 'The link is broken, or the page has moved. Three ways are still open.'),
  backHome: t('Retour à l’accueil', 'Back home'),
  loading: t('Chargement', 'Loading'),
  privacy: t('Confidentialité', 'Privacy'),
  legal: t('Mentions légales', 'Legal notice'),
  email: t('E-mail', 'Email'),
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
    'Étudiant en 3e bachelier ingénieur civil à l’ULiège. Master en science des données dès 2027. Développeur chez Frog Tech, à Liège.',
    'Third-year civil engineering student at ULiège. Master’s in data science from 2027. Developer at Frog Tech, in Liège.',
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
    'Rawstyle, made in Belgium. DJ et producteur autodidacte, basé à Liège. Tous les genres hard, sur CDJ et XDJ.',
    'Rawstyle, made in Belgium. Self-taught DJ and producer based in Liège. Every hard genre, on CDJ and XDJ.',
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
    'Clubs, festivals, soirées étudiantes. Belgique et pays voisins. Le promo set est envoyé sur demande.',
    'Clubs, festivals, student nights. Belgium and nearby countries. The promo set is sent on request.',
  ),
  write: t('Écrire', 'Write'),
  dm: t('Message sur Instagram', 'Message on Instagram'),
  promo: t('Demander le promo set', 'Request the promo set'),
  play: t('Lecture', 'Play'),
  pause: t('Pause', 'Pause'),
  idle: t('Choisir un titre', 'Pick a track'),
  soundcloudOnly: t('Sur SoundCloud', 'On SoundCloud'),
  sleeve: t('Pochette de', 'Sleeve of'),
}

export type Track = { slug: string; title: string; artists: string; cover?: string; audio?: string; unreleased?: boolean }

export const tracks: Track[] = [
  { slug: 'counting-days', title: 'Counting Days', artists: 'Axiom, Vivianity', cover: '/covers/counting-days.webp' },
  { slug: 'prison', title: 'Prison', artists: 'Axiom' },
  { slug: 'til-sunrise', title: 'Til Sunrise', artists: 'Vivianity, Axiom' },
  { slug: 'power', title: 'Power', artists: 'Axiom', cover: '/covers/power.webp', audio: '/audio/power-extrait.mp3', unreleased: true },
]

export const links = {
  // For now Alexandre's own mailbox; moves to an @verral.net address with the domain.
  email: 'alex.113xA@gmail.com',
  github: 'https://github.com/113xA',
  linkedin: 'https://www.linkedin.com/in/alexverr/',
  soundcloud: 'https://soundcloud.com/axiom-raw',
  instagram: 'https://www.instagram.com/axiom.raw/',
}

export const booking = {
  formTitle: t('Demande de booking', 'Booking request'),
  intro: t(
    'Remplis ces champs : ton logiciel de mail s’ouvre avec la demande prête à envoyer.',
    'Fill in these fields: your mail app opens with the request ready to send.',
  ),
  name: t('Nom ou organisation', 'Name or organisation'),
  email: t('E-mail', 'Email'),
  date: t('Date de l’événement', 'Event date'),
  place: t('Lieu (salle, ville)', 'Venue (club, city)'),
  kind: t('Type d’événement', 'Kind of event'),
  kinds: {
    club: t('Club', 'Club'),
    festival: t('Festival', 'Festival'),
    student: t('Soirée étudiante', 'Student night'),
    other: t('Autre', 'Other'),
  },
  message: t('Message', 'Message'),
  messageHint: t('Horaire, durée du set, matériel, cachet…', 'Time slot, set length, gear, fee…'),
  send: t('Préparer le mail', 'Prepare the email'),
  sending: t('Ouverture du mail…', 'Opening your mail app…'),
  errors: {
    summary: t('Quelques champs sont à revoir.', 'A few fields need another look.'),
    name: t('Indique un nom ou une organisation.', 'Enter a name or an organisation.'),
    email: t('Cette adresse e-mail ne semble pas valide.', 'This email address does not look valid.'),
    date: t('Choisis une date à venir.', 'Pick a date in the future.'),
    place: t('Indique la salle ou la ville.', 'Enter the venue or the city.'),
    message: t('Quelques mots de plus (20 caractères minimum).', 'A few more words (20 characters minimum).'),
  },
  subject: t('Booking Axiom', 'Axiom booking'),
  sticky: t('Booker Axiom', 'Book Axiom'),
}

export const thanks = {
  title: t('Merci.', 'Thank you.'),
  text: t(
    'Ton logiciel de mail s’est ouvert avec la demande. Envoie-la : je réponds en général sous quelques jours.',
    'Your mail app opened with the request. Send it: I usually reply within a few days.',
  ),
  fallback: t('Rien ne s’est ouvert ? Écris directement à', 'Nothing opened? Write directly to'),
  back: t('Retour à Axiom', 'Back to Axiom'),
}

export const contactCta = {
  ingenieur: t('Me contacter', 'Get in touch'),
}

type Section = { title: T; body: T[] }

export const privacy: { title: T; description: T; updated: T; sections: Section[] } = {
  title: t('Confidentialité', 'Privacy'),
  description: t(
    'Ce que verral.net collecte (presque rien), ce qui reste dans ton navigateur, et tes droits.',
    'What verral.net collects (almost nothing), what stays in your browser, and your rights.',
  ),
  updated: t('Mise à jour : 19 décembre 2026', 'Updated: 19 December 2026'),
  sections: [
    {
      title: t('Qui', 'Who'),
      body: [
        t(
          `Ce site est publié par Alexandre Verrechia, qui est responsable des données traitées ici. Contact : ${links.email}.`,
          `This site is published by Alexandre Verrechia, who is responsible for the data handled here. Contact: ${links.email}.`,
        ),
      ],
    },
    {
      title: t('Ce qui est collecté', 'What is collected'),
      body: [
        t(
          'Aucun compte, aucune publicité, aucun cookie de suivi. La mesure d’audience (Vercel Web Analytics) compte les visites de façon agrégée, sans cookie et sans conserver d’adresse IP.',
          'No account, no advertising, no tracking cookie. Audience measurement (Vercel Web Analytics) counts visits in aggregate, without cookies and without keeping IP addresses.',
        ),
        t(
          'L’hébergeur enregistre des journaux techniques (adresse IP, page demandée, date) pour la sécurité et le bon fonctionnement du site, et les supprime après une courte durée.',
          'The host keeps technical logs (IP address, requested page, date) for security and to keep the site running, and deletes them after a short time.',
        ),
      ],
    },
    {
      title: t('Stockage dans le navigateur', 'Stored in your browser'),
      body: [
        t(
          'Un cookie « locale » retient la langue choisie quand tu changes de langue (un an). Le thème choisi avec le bouton ◐ reste dans le navigateur le temps de la visite. Les deux sont nécessaires au fonctionnement et ne quittent pas ton appareil pour autre chose.',
          'A “locale” cookie remembers the language you pick when you switch (one year). The theme picked with the ◐ button stays in the browser for the visit. Both are needed for the site to work and are not used for anything else.',
        ),
      ],
    },
    {
      title: t('Formulaire de booking', 'Booking form'),
      body: [
        t(
          'Le formulaire n’envoie rien à un serveur : il prépare un e-mail dans ton propre logiciel de mail. Si tu l’envoies, il est conservé le temps de traiter la demande et des échanges qui suivent.',
          'The form sends nothing to a server: it prepares an email in your own mail app. If you send it, it is kept for as long as the request and the conversation that follows need.',
        ),
      ],
    },
    {
      title: t('Tes droits', 'Your rights'),
      body: [
        t(
          'Selon le RGPD, tu peux demander l’accès, la rectification ou l’effacement de tes données en écrivant à l’adresse ci-dessus. Tu peux aussi saisir l’Autorité de protection des données (autoriteprotectiondonnees.be).',
          'Under the GDPR, you can ask to access, correct or erase your data by writing to the address above. You can also contact the Belgian Data Protection Authority (dataprotectionauthority.be).',
        ),
      ],
    },
  ],
}

export const legal: { title: T; description: T; sections: Section[] } = {
  title: t('Mentions légales', 'Legal notice'),
  description: t('Éditeur, hébergement, droits sur les contenus et crédits de verral.net.', 'Publisher, hosting, content rights and credits of verral.net.'),
  sections: [
    {
      title: t('Éditeur', 'Publisher'),
      body: [t(`Alexandre Verrechia, Liège (Belgique). Contact : ${links.email}.`, `Alexandre Verrechia, Liège (Belgium). Contact: ${links.email}.`)],
    },
    {
      title: t('Hébergement', 'Hosting'),
      body: [
        t(
          'Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (vercel.com). Copie statique : OVH SAS, 2 rue Kellermann, 59100 Roubaix, France (ovhcloud.com).',
          'Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States (vercel.com). Static copy: OVH SAS, 2 rue Kellermann, 59100 Roubaix, France (ovhcloud.com).',
        ),
      ],
    },
    {
      title: t('Contenus', 'Content'),
      body: [
        t(
          'Textes, visuels, pochettes, logo Axiom et extraits audio appartiennent à leurs auteurs. Pas de reprise sans accord écrit. Les morceaux en collaboration restent la propriété de tous leurs auteurs.',
          'Texts, visuals, sleeves, the Axiom logo and audio previews belong to their authors. No reuse without written consent. Collaborations remain the property of all their authors.',
        ),
      ],
    },
    {
      title: t('Crédits', 'Credits'),
      body: [
        t(
          'Polices Host Grotesk et JetBrains Mono (SIL Open Font License). Rendu 3D avec three.js (licence MIT). Site construit avec Next.js et Payload.',
          'Host Grotesk and JetBrains Mono fonts (SIL Open Font License). 3D rendering with three.js (MIT licence). Built with Next.js and Payload.',
        ),
      ],
    },
  ],
}
