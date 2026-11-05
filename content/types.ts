/** Shape of each document once resolved to one language. Matches content/schema.ts. */

type Seo = { seoTitle: string; seoDescription: string; shareImage: string }

export type HomeContent = Seo & {
  name: string
  intro: string
  engineeringTitle: string
  engineeringBody: string
  axiomTitle: string
  axiomBody: string
  contactTitle: string
  contactBody: string
}

export type Project = {
  title: string
  year: string
  summary: string
  stack: string[]
  url: string
  repository: string
  image: string
}

export type StudiesContent = Seo & {
  title: string
  intro: string
  optionsHeading: string
  options: Array<{ title: string; body: string; figure: string }>
  foundationsHeading: string
  foundations: Array<{ title: string; items: string[] }>
  projectsHeading: string
  projects: Project[]
}

export type FrogTechContent = Seo & {
  title: string
  intro: string
  roleHeading: string
  roleBody: string
  myWork: Array<{ title: string; summary: string; url: string }>
  servicesHeading: string
  services: Array<{ title: string; body: string }>
  organizationHeading: string
  organizationNote: string
  organizationProjects: Array<{ title: string; category: string; url: string }>
  siteLabel: string
  siteUrl: string
}

export type ParcoursContent = Seo & {
  title: string
  intro: string
  experienceHeading: string
  experience: Array<{
    role: string
    organization: string
    period: string
    location: string
    body: string
    href: string
    startYear: string
    endYear: string
  }>
  educationHeading: string
  education: Array<{ school: string; degree: string; period: string; body: string; startYear: string; endYear: string }>
  skillsHeading: string
  skills: string[]
}

export type AxiomContent = Seo & {
  banner: string
  heading: string
  intro: string
  bio: string
  listenHeading: string
  releasesHeading: string
  linksHeading: string
}

export type Release = {
  title: string
  slug: string
  year: string
  type: string
  featuring: string
  cover: string
  description: string
  spotifyUrl: string
  soundcloudUrl: string
  appleMusicUrl: string
  youtubeUrl: string
}

export type ReleasesContent = { items: Release[] }

export type PressContent = Seo & {
  title: string
  intro: string
  shortBioHeading: string
  shortBio: string
  longBioHeading: string
  longBio: string
  photosHeading: string
  photos: Array<{ image: string; caption: string; credit: string }>
  logosHeading: string
  logos: Array<{ label: string; image: string }>
  documentsHeading: string
  documents: Array<{ label: string; file: string }>
  bookingHeading: string
  bookingBody: string
}

export type FiguresContent = {
  orbitalCaption: string
  orbitalAlt: string
  packetCaption: string
  packetAlt: string
  regressionCaption: string
  regressionAlt: string
  networkCaption: string
  networkAlt: string
  networkLabels: string[]
  timelineCaption: string
  timelineAlt: string
  kickCaption: string
  kickAlt: string
  zeroCaption: string
  zeroAlt: string
}

export type SettingsContent = {
  fullName: string
  artistName: string
  location: string
  summary: string
  twitterHandle: string
  github: string
  linkedin: string
  uliege: string
  axiomSpotify: string
  axiomSoundcloud: string
  axiomInstagram: string
  axiomLinktree: string
  axiomAppleMusic: string
  axiomYoutube: string
  axiomEmail: string
}

export type UiContent = Record<
  | "navHome"
  | "navStudies"
  | "navFrogTech"
  | "navParcours"
  | "navAxiom"
  | "navPress"
  | "navContact"
  | "skipToContent"
  | "switchLanguage"
  | "switchTheme"
  | "languageHint"
  | "languageHintAction"
  | "dismiss"
  | "footerRights"
  | "notFoundTitle"
  | "notFoundBody"
  | "notFoundLink"
  | "formName"
  | "formEmail"
  | "formMessage"
  | "formSend"
  | "formSending"
  | "formSent"
  | "formError"
  | "formLimited"
  | "loadPlayer"
  | "playerNotice"
  | "linkGithub"
  | "linkLinkedin"
  | "linkSource"
  | "linkVisit"
  | "releaseBack"
  | "releaseListen"
  | "releaseFeaturing"
  | "pressDownload"
  | "pressPhotoBy"
  | "pressContact",
  string
>

export type ContentMap = {
  home: HomeContent
  studies: StudiesContent
  frogTech: FrogTechContent
  parcours: ParcoursContent
  axiom: AxiomContent
  releases: ReleasesContent
  press: PressContent
  figures: FiguresContent
  settings: SettingsContent
  ui: UiContent
}
