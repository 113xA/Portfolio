/**
 * Describes every editable document. The admin forms, validation and language
 * handling are all generated from these definitions, so adding a field here is
 * enough to make it editable. Default values live in content/defaults.ts.
 */

type Base = { key: string; label: string; help?: string }

export type Field =
  | (Base & { kind: "text" | "textarea"; translated: boolean; maxLength?: number })
  | (Base & { kind: "strings"; translated: boolean })
  | (Base & { kind: "url" | "email" | "image" | "file" | "slug" })
  | (Base & { kind: "list"; itemTitle: string; fields: Field[] })

const text = (key: string, label: string, help?: string): Field => ({
  kind: "text",
  key,
  label,
  help,
  translated: true,
})
const plain = (key: string, label: string, help?: string): Field => ({
  kind: "text",
  key,
  label,
  help,
  translated: false,
})
const area = (key: string, label: string, help?: string): Field => ({
  kind: "textarea",
  key,
  label,
  help,
  translated: true,
})
const strings = (key: string, label: string, translated = true): Field => ({
  kind: "strings",
  key,
  label,
  help: "One per line.",
  translated,
})
const url = (key: string, label: string, help?: string): Field => ({ kind: "url", key, label, help })
const email = (key: string, label: string, help?: string): Field => ({ kind: "email", key, label, help })
const image = (key: string, label: string, help?: string): Field => ({ kind: "image", key, label, help })
const file = (key: string, label: string, help?: string): Field => ({ kind: "file", key, label, help })
const list = (key: string, label: string, itemTitle: string, fields: Field[]): Field => ({
  kind: "list",
  key,
  label,
  itemTitle,
  fields,
})

const seo: Field[] = [
  {
    kind: "text",
    key: "seoTitle",
    label: "Search title",
    help: "Shown in Google and browser tabs. Aim for under 60 characters.",
    translated: true,
    maxLength: 70,
  },
  {
    kind: "textarea",
    key: "seoDescription",
    label: "Search description",
    help: "Shown under the title in Google. Aim for under 155 characters.",
    translated: true,
    maxLength: 170,
  },
  image("shareImage", "Share image", "Optional. Used on LinkedIn, WhatsApp, etc. A plain one is generated if empty."),
]

export type DocumentDefinition = {
  id: DocumentId
  title: string
  description: string
  /** Public page opened by the preview button. */
  previewPath: string
  fields: Field[]
}

export const DOCUMENT_IDS = [
  "home",
  "studies",
  "frogTech",
  "parcours",
  "axiom",
  "releases",
  "press",
  "figures",
  "settings",
  "ui",
] as const

export type DocumentId = (typeof DOCUMENT_IDS)[number]

export const DOCUMENTS: Record<DocumentId, DocumentDefinition> = {
  home: {
    id: "home",
    title: "Home",
    description: "Your introduction, the two doors, and the contact section.",
    previewPath: "/",
    fields: [
      ...seo,
      plain("name", "Name"),
      area("intro", "Introduction"),
      text("engineeringTitle", "Engineering: title"),
      area("engineeringBody", "Engineering: text"),
      text("axiomTitle", "Axiom: title"),
      area("axiomBody", "Axiom: text"),
      text("contactTitle", "Contact: title"),
      area("contactBody", "Contact: text"),
    ],
  },
  studies: {
    id: "studies",
    title: "Studies",
    description: "What you study, and your projects.",
    previewPath: "/studies",
    fields: [
      ...seo,
      text("title", "Title"),
      area("intro", "Introduction"),
      text("optionsHeading", "Options: heading"),
      list("options", "Options", "title", [
        text("title", "Name"),
        area("body", "Description"),
        plain("figure", "Figure", "regression, packet, or empty for none."),
      ]),
      text("foundationsHeading", "Courses: heading"),
      list("foundations", "Course groups", "title", [text("title", "Group"), strings("items", "Courses")]),
      text("projectsHeading", "Projects: heading"),
      list("projects", "Projects", "title", [
        text("title", "Title"),
        plain("year", "Year"),
        area("summary", "What it is and what you did"),
        strings("stack", "Tools", false),
        url("url", "Link"),
        url("repository", "Source code"),
        image("image", "Image"),
      ]),
    ],
  },
  frogTech: {
    id: "frogTech",
    title: "Frog Tech",
    description: "The nonprofit, your work there, and its projects.",
    previewPath: "/frog-tech",
    fields: [
      ...seo,
      text("title", "Title"),
      area("intro", "Introduction"),
      text("roleHeading", "Your role: heading"),
      area("roleBody", "Your role: text"),
      list("myWork", "Projects you worked on", "title", [
        text("title", "Title"),
        area("summary", "What you did"),
        url("url", "Link"),
      ]),
      text("servicesHeading", "What Frog Tech does: heading"),
      list("services", "Services", "title", [text("title", "Name"), area("body", "Description")]),
      text("organizationHeading", "Organization's projects: heading"),
      area("organizationNote", "Organization's projects: note"),
      list("organizationProjects", "Organization's projects", "title", [
        plain("title", "Title"),
        text("category", "Type"),
        url("url", "Link"),
      ]),
      text("siteLabel", "Website link label"),
      url("siteUrl", "Website"),
    ],
  },
  parcours: {
    id: "parcours",
    title: "Parcours",
    description: "Timeline of experience and education, and skills.",
    previewPath: "/parcours",
    fields: [
      ...seo,
      text("title", "Title"),
      area("intro", "Introduction"),
      text("experienceHeading", "Experience: heading"),
      list("experience", "Experience", "role", [
        text("role", "Role"),
        plain("organization", "Organization"),
        text("period", "Period"),
        text("location", "Location"),
        area("body", "Description"),
        url("href", "Link", "Page on this site (such as /frog-tech) or a full address."),
        plain("startYear", "Timeline: first year", "Such as 2024. Needed for the entry to appear on the timeline."),
        plain("endYear", "Timeline: last year", "Empty if it's ongoing. Use ? if it ended but the year isn't set; the bar is then dashed."),
      ]),
      text("educationHeading", "Education: heading"),
      list("education", "Education", "school", [
        text("school", "School"),
        text("degree", "Degree"),
        text("period", "Period"),
        area("body", "Description"),
        plain("startYear", "Timeline: first year", "Such as 2024. Needed for the entry to appear on the timeline."),
        plain("endYear", "Timeline: last year", "Empty if it's ongoing. Use ? if it ended but the year isn't set; the bar is then dashed."),
      ]),
      text("skillsHeading", "Skills: heading"),
      strings("skills", "Skills"),
    ],
  },
  axiom: {
    id: "axiom",
    title: "Axiom",
    description: "The Axiom page. Releases and the press kit have their own sections.",
    previewPath: "/axiom",
    fields: [
      ...seo,
      image("banner", "Banner"),
      text("heading", "Page heading", "Read by search engines and screen readers; the banner shows the name visually."),
      area("intro", "Introduction"),
      area("bio", "About"),
      text("listenHeading", "Player: heading"),
      text("releasesHeading", "Releases: heading"),
      text("linksHeading", "Links: heading"),
    ],
  },
  releases: {
    id: "releases",
    title: "Releases",
    description: "Each release gets its own page at /axiom/slug.",
    previewPath: "/axiom",
    fields: [
      list("items", "Releases", "title", [
        plain("title", "Title"),
        {
          kind: "slug",
          key: "slug",
          label: "Address",
          help: "Lowercase letters, numbers and hyphens. Becomes /axiom/this-value.",
        },
        plain("year", "Year"),
        text("type", "Type"),
        plain("featuring", "Featuring"),
        image("cover", "Cover art"),
        area("description", "Description"),
        url("spotifyUrl", "Spotify"),
        url("soundcloudUrl", "SoundCloud"),
        url("appleMusicUrl", "Apple Music"),
        url("youtubeUrl", "YouTube"),
      ]),
    ],
  },
  press: {
    id: "press",
    title: "Press kit",
    description: "Bios, photos, logos and booking details for promoters.",
    previewPath: "/axiom/press",
    fields: [
      ...seo,
      text("title", "Title"),
      area("intro", "Introduction"),
      text("shortBioHeading", "Short bio: heading"),
      area("shortBio", "Short bio"),
      text("longBioHeading", "Long bio: heading"),
      area("longBio", "Long bio"),
      text("photosHeading", "Photos: heading"),
      list("photos", "Photos", "caption", [
        image("image", "Photo"),
        text("caption", "Caption"),
        plain("credit", "Photographer"),
      ]),
      text("logosHeading", "Logos: heading"),
      list("logos", "Logos", "label", [text("label", "Name"), image("image", "File")]),
      text("documentsHeading", "Documents: heading"),
      list("documents", "Documents", "label", [
        text("label", "Name"),
        file("file", "File", "A PDF, such as a tech rider."),
      ]),
      text("bookingHeading", "Booking: heading"),
      area("bookingBody", "Booking: text"),
    ],
  },
  figures: {
    id: "figures",
    title: "Figures",
    description: "Captions and descriptions of the numbered figures. A caption should only say what the figure really shows.",
    previewPath: "/",
    fields: [
      area("orbitalCaption", "Fig. 1, orbital: caption"),
      area("orbitalAlt", "Fig. 1, orbital: description for screen readers"),
      area("packetCaption", "Fig. 3, wave packet: caption"),
      area("packetAlt", "Fig. 3, wave packet: description for screen readers"),
      area("regressionCaption", "Fig. 2, regression: caption"),
      area("regressionAlt", "Fig. 2, regression: description for screen readers"),
      area("networkCaption", "Fig. 4, network: caption"),
      area("networkAlt", "Fig. 4, network: description for screen readers"),
      strings("networkLabels", "Fig. 4, network: labels, left to right, top to bottom"),
      area("timelineCaption", "Fig. 5, timeline: caption"),
      area("timelineAlt", "Fig. 5, timeline: description for screen readers"),
      area("kickCaption", "Fig. 6, kick: caption"),
      area("kickAlt", "Fig. 6, kick: description for screen readers"),
      area("zeroCaption", "Fig. 0, not-found page: caption"),
      area("zeroAlt", "Fig. 0, not-found page: description for screen readers"),
    ],
  },
  settings: {
    id: "settings",
    title: "Links & details",
    description: "Your name, addresses and profile links. Empty links are hidden everywhere.",
    previewPath: "/",
    fields: [
      plain("fullName", "Full name"),
      plain("artistName", "Artist name"),
      text("location", "Location"),
      area("summary", "One-line description", "Used in the footer, structured data and llms.txt."),
      plain("twitterHandle", "X / Twitter handle", "With the @. Leave empty if unused."),
      url("github", "GitHub"),
      url("linkedin", "LinkedIn"),
      url("uliege", "ULiège website"),
      url("axiomSpotify", "Axiom: Spotify artist page"),
      url("axiomSoundcloud", "Axiom: SoundCloud"),
      url("axiomInstagram", "Axiom: Instagram"),
      url("axiomLinktree", "Axiom: Linktree"),
      url("axiomAppleMusic", "Axiom: Apple Music"),
      url("axiomYoutube", "Axiom: YouTube"),
      email("axiomEmail", "Axiom: booking email"),
    ],
  },
  ui: {
    id: "ui",
    title: "Interface text",
    description: "Navigation, buttons, form labels and small text around the site.",
    previewPath: "/",
    fields: [
      text("navHome", "Navigation: home"),
      text("navStudies", "Navigation: studies"),
      text("navFrogTech", "Navigation: Frog Tech"),
      text("navParcours", "Navigation: parcours"),
      text("navAxiom", "Navigation: Axiom"),
      text("navPress", "Navigation: press kit"),
      text("navContact", "Navigation: contact"),
      text("skipToContent", "Skip link"),
      text("switchLanguage", "Language switch description"),
      text("switchTheme", "Theme switch description"),
      text("languageHint", "Language suggestion", "Offered to visitors whose browser uses the other language."),
      text("languageHintAction", "Language suggestion: link"),
      text("dismiss", "Dismiss"),
      text("footerRights", "Footer: rights"),
      text("notFoundTitle", "Not found: title"),
      text("notFoundBody", "Not found: text"),
      text("notFoundLink", "Not found: link"),
      text("formName", "Form: name"),
      text("formEmail", "Form: email"),
      text("formMessage", "Form: message"),
      text("formSend", "Form: send"),
      text("formSending", "Form: sending"),
      text("formSent", "Form: sent"),
      text("formError", "Form: error"),
      text("formLimited", "Form: too many messages"),
      text("loadPlayer", "Player: load button"),
      text("playerNotice", "Player: notice", "Explains that loading the player connects to Spotify."),
      text("linkGithub", "Link label: GitHub"),
      text("linkLinkedin", "Link label: LinkedIn"),
      text("linkSource", "Link label: source code"),
      text("linkVisit", "Link label: visit"),
      text("releaseBack", "Release page: back link"),
      text("releaseListen", "Release page: listen heading"),
      text("releaseFeaturing", "Release page: featuring"),
      text("pressDownload", "Press kit: download"),
      text("pressPhotoBy", "Press kit: photo credit"),
      text("pressContact", "Press kit: contact form link"),
    ],
  },
}
