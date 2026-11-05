/**
 * Starting content. The site shows these values until a document is published
 * in the admin. Facts here come from what the site already said or what was
 * confirmed directly; anything unknown is left empty and stays hidden.
 */
import type { DocumentId } from "./schema"

type T = { en: string; fr: string }
const t = (en: string, fr: string): T => ({ en, fr })
const seo = (title: T, description: T) => ({
  seoTitle: title,
  seoDescription: description,
  shareImage: "",
})

const SPOTIFY_ARTIST = "https://open.spotify.com/artist/08y9D7IfS2J2n25PhNdEDm"

const release = (title: string, slug: string, year: string, featuring = "") => ({
  title,
  slug,
  year,
  type: t("Single", "Single"),
  featuring,
  cover: "",
  description: t("", ""),
  spotifyUrl: "",
  soundcloudUrl: "",
  appleMusicUrl: "",
  youtubeUrl: "",
})

export const DEFAULTS: Record<DocumentId, Record<string, unknown>> = {
  home: {
    ...seo(
      t(
        "Alexandre Verrechia: engineering student and Axiom",
        "Alexandre Verrechia : étudiant ingénieur et Axiom"
      ),
      t(
        "Engineering student at ULiège (data science and quantum mechanics), developer at Frog Tech, and rawstyle producer as Axiom.",
        "Étudiant ingénieur à l'ULiège (science des données et mécanique quantique), développeur chez Frog Tech et producteur de rawstyle sous le nom d'Axiom."
      )
    ),
    name: "Alexandre Verrechia",
    intro: t(
      "I'm in my third year of engineering at ULiège, with options in data science and quantum mechanics. I'm a developer at Frog Tech, and I make rawstyle as Axiom.",
      "Je suis en troisième année d'ingénieur à l'ULiège, avec les options science des données et mécanique quantique. Je suis développeur chez Frog Tech et je produis du rawstyle sous le nom d'Axiom."
    ),
    engineeringTitle: t("Engineering", "Ingénierie"),
    engineeringBody: t(
      "What I study, and the Liège nonprofit I write software for.",
      "Ce que j'étudie, et l'ASBL liégeoise pour laquelle je développe."
    ),
    axiomTitle: t("Axiom", "Axiom"),
    axiomBody: t(
      "Rawstyle, self-taught and made in Belgium.",
      "Du rawstyle, en autodidacte, depuis la Belgique."
    ),
    contactTitle: t("Write to me", "M'écrire"),
    contactBody: t(
      "A question, a project or a booking. I read every message myself.",
      "Une question, un projet ou une date. Je lis chaque message moi-même."
    ),
  },
  studies: {
    ...seo(
      t("Engineering studies at ULiège", "Études d'ingénieur à l'ULiège"),
      t(
        "Third-year engineering student at the University of Liège, with options in data science and quantum mechanics.",
        "Étudiant en troisième année d'ingénieur à l'Université de Liège, options science des données et mécanique quantique."
      )
    ),
    title: t("Engineering at ULiège", "Ingénieur à l'ULiège"),
    intro: t(
      "I'm in bac 3, the third year of the engineering bachelor at the University of Liège. This year I chose two options: data science and quantum mechanics.",
      "Je suis en bac 3, la troisième année du bachelier ingénieur à l'Université de Liège. Cette année, j'ai choisi deux options : la science des données et la mécanique quantique."
    ),
    optionsHeading: t("My options", "Mes options"),
    options: [
      {
        title: t("Data science", "Science des données"),
        body: t(
          "Going from raw data to a model, and checking whether its results hold up.",
          "Passer de données brutes à un modèle, et vérifier que ses résultats tiennent."
        ),
        figure: "regression",
      },
      {
        title: t("Quantum mechanics", "Mécanique quantique"),
        body: t(
          "The physics of quantum systems and the mathematics used to describe them.",
          "La physique des systèmes quantiques et les mathématiques qui les décrivent."
        ),
        figure: "packet",
      },
    ],
    foundationsHeading: t("The courses behind them", "Les cours de base"),
    foundations: [
      {
        title: t("Mathematics", "Mathématiques"),
        items: {
          en: ["Analysis", "Linear algebra", "Probability and statistics", "Numerical methods"],
          fr: ["Analyse", "Algèbre linéaire", "Probabilités et statistiques", "Méthodes numériques"],
        },
      },
      {
        title: t("Physics and engineering", "Physique et ingénierie"),
        items: {
          en: ["Mechanics", "Thermodynamics", "Electronics", "Signal processing"],
          fr: ["Mécanique", "Thermodynamique", "Électronique", "Traitement du signal"],
        },
      },
      {
        title: t("Computing", "Informatique"),
        items: {
          en: ["Algorithms", "Data structures", "Software engineering"],
          fr: ["Algorithmique", "Structures de données", "Génie logiciel"],
        },
      },
    ],
    projectsHeading: t("Projects", "Projets"),
    projects: [],
  },
  frogTech: {
    ...seo(
      t("Developer at Frog Tech, Liège", "Développeur chez Frog Tech, Liège"),
      t(
        "Frog Tech is a Liège nonprofit helping small and student organizations use practical digital tools. I work there as a developer.",
        "Frog Tech est une ASBL liégeoise qui aide les petites structures et les organisations étudiantes à utiliser des outils numériques utiles. J'y suis développeur."
      )
    ),
    title: t("Frog Tech", "Frog Tech"),
    intro: t(
      "Frog Tech is a nonprofit in Liège. It helps small and student organizations use simple digital tools, and trains their teams to keep using them.",
      "Frog Tech est une ASBL liégeoise. Elle aide les petites structures et les organisations étudiantes à utiliser des outils numériques simples, et forme leurs équipes à s'en servir."
    ),
    roleHeading: t("What I do there", "Ce que j'y fais"),
    roleBody: t("I joined in 2026 as a developer.", "J'ai rejoint l'équipe en 2026 comme développeur."),
    myWork: [],
    servicesHeading: t("What Frog Tech does", "Ce que fait Frog Tech"),
    services: [
      {
        title: t("Web development", "Développement web"),
        body: t(
          "Straightforward websites and applications.",
          "Des sites et des applications qui vont à l'essentiel."
        ),
      },
      {
        title: t("Network", "Réseau"),
        body: t(
          "Hands-on help running networks for small organizations.",
          "Une aide concrète pour gérer le réseau des petites structures."
        ),
      },
      {
        title: t("Helpdesk", "Helpdesk"),
        body: t(
          "One-off IT support for teams and students who are stuck.",
          "Un support ponctuel pour les équipes et les étudiants bloqués."
        ),
      },
      {
        title: t("Training", "Formations"),
        body: t(
          "Workshops so that everyone can use their digital tools with confidence.",
          "Des ateliers pour que chacun utilise ses outils numériques en confiance."
        ),
      },
    ],
    organizationHeading: t("Frog Tech's projects", "Les projets de Frog Tech"),
    organizationNote: t(
      "These are the organization's projects, not a list of my own work.",
      "Ce sont les projets de l'association, pas la liste de mes réalisations."
    ),
    organizationProjects: [
      { title: "Unifestival", category: t("Website and map", "Site web et carte"), url: "https://unifestival.org" },
      { title: "Frog SCM", category: t("Organization intranet", "Intranet d'organisation"), url: "https://frog-tech.be/" },
      { title: "My Frog Map", category: t("Interactive maps", "Cartes interactives"), url: "https://frog-tech.be/" },
    ],
    siteLabel: t("Visit frog-tech.be", "Visiter frog-tech.be"),
    siteUrl: "https://frog-tech.be/",
  },
  parcours: {
    ...seo(
      t("Parcours: experience and education", "Parcours : expérience et formation"),
      t(
        "Alexandre Verrechia's experience and education: ULiège, Frog Tech, VentureLab Belgium and Axiom.",
        "L'expérience et la formation d'Alexandre Verrechia : ULiège, Frog Tech, VentureLab Belgium et Axiom."
      )
    ),
    title: t("Parcours", "Parcours"),
    intro: t(
      "Where I've studied and what I've worked on, most recent first.",
      "Ce que j'ai étudié et les projets auxquels j'ai participé, du plus récent au plus ancien."
    ),
    experienceHeading: t("Experience", "Expérience"),
    experience: [
      {
        role: t("Developer", "Développeur"),
        organization: "Frog Tech",
        period: t("2026 to present", "Depuis 2026"),
        location: t("Liège, Belgium", "Liège, Belgique"),
        body: t(
          "Software development at a nonprofit that helps small and student organizations use digital tools.",
          "Développement logiciel dans une ASBL qui aide les petites structures et les organisations étudiantes à utiliser des outils numériques."
        ),
        href: "/frog-tech",
        startYear: "2026",
        endYear: "",
      },
      {
        role: t("Entrepreneurship programme", "Parcours entrepreneurial"),
        organization: "VentureLab Belgium",
        period: t("From 2024", "À partir de 2024"),
        location: t("Liège, Belgium", "Liège, Belgique"),
        body: t(
          "Learned customer interviews, business models and pitching at VentureLab's incubator.",
          "Apprentissage des entretiens clients, des modèles économiques et du pitch à l'incubateur VentureLab."
        ),
        href: "",
        startYear: "2024",
        endYear: "?",
      },
      {
        role: t("Volunteer", "Bénévole"),
        organization: "Centrale des Cours de la FSA",
        period: t("2023 to present", "Depuis 2023"),
        location: t("Liège, Belgium", "Liège, Belgique"),
        body: t(
          "Student life and academic support at the Faculty of Applied Sciences.",
          "Vie étudiante et soutien académique à la Faculté des Sciences Appliquées."
        ),
        href: "",
        startYear: "2023",
        endYear: "",
      },
      {
        role: t("Producer and DJ", "Producteur et DJ"),
        organization: "Axiom",
        period: t("2020 to present", "Depuis 2020"),
        location: t("Belgium", "Belgique"),
        body: t(
          "Rawstyle production and sound design in FL Studio, and live sets.",
          "Production rawstyle et sound design sur FL Studio, et sets live."
        ),
        href: "/axiom",
        startYear: "2020",
        endYear: "",
      },
    ],
    educationHeading: t("Education", "Formation"),
    education: [
      {
        school: t("University of Liège", "Université de Liège"),
        degree: t("Engineering, bachelor (bac 3)", "Ingénieur, bachelier (bac 3)"),
        period: t("2024 to present", "Depuis 2024"),
        body: t(
          "Options in data science and quantum mechanics.",
          "Options science des données et mécanique quantique."
        ),
        startYear: "2024",
        endYear: "",
      },
      {
        school: t("Institut Sainte-Marie, Huy", "Institut Sainte-Marie, Huy"),
        degree: t("Secondary school diploma (CESS), mathematical sciences", "CESS, sciences mathématiques"),
        period: t("2018 to 2024", "2018 à 2024"),
        body: t("", ""),
        startYear: "2018",
        endYear: "2024",
      },
    ],
    skillsHeading: t("Skills", "Compétences"),
    skills: {
      en: ["Python", "TypeScript", "React and Next.js", "Node.js", "Data analysis", "Mathematical modelling", "FL Studio", "Sound design"],
      fr: ["Python", "TypeScript", "React et Next.js", "Node.js", "Analyse de données", "Modélisation mathématique", "FL Studio", "Sound design"],
    },
  },
  axiom: {
    ...seo(
      t("Axiom: rawstyle producer and DJ from Belgium", "Axiom : producteur et DJ rawstyle belge"),
      t(
        "Axiom is the rawstyle project of Belgian producer and DJ Alexandre Verrechia. Releases, links and press kit.",
        "Axiom est le projet rawstyle du producteur et DJ belge Alexandre Verrechia. Sorties, liens et dossier de presse."
      )
    ),
    banner: "/axiom-banner.jpg",
    heading: t("Axiom", "Axiom"),
    intro: t(
      "Axiom is my rawstyle project: hard kicks and melodies, made in Belgium.",
      "Axiom est mon projet rawstyle : des kicks durs et des mélodies, depuis la Belgique."
    ),
    bio: t(
      "I taught myself production and started in 2020. I work in FL Studio and play live sets.",
      "J'ai appris la production en autodidacte à partir de 2020. Je travaille sur FL Studio et je joue en live."
    ),
    listenHeading: t("Listen", "Écouter"),
    releasesHeading: t("Releases", "Sorties"),
    linksHeading: t("Find me", "Me retrouver"),
  },
  releases: {
    items: [
      release("High in the Sky", "high-in-the-sky", "2025"),
      release("Til Sunrise", "til-sunrise", "2025", "Vivianity"),
      release("Nothing to Lose", "nothing-to-lose", "2025"),
      release("Prison", "prison", "2025"),
      release("Gbang", "gbang", "2024"),
      release("Horizon", "horizon", "2024"),
      release("Goliath", "goliath", "2023"),
    ],
  },
  press: {
    ...seo(
      t("Axiom press kit", "Dossier de presse d'Axiom"),
      t(
        "Bios, logos and booking details for Axiom, a rawstyle producer and DJ from Belgium.",
        "Biographies, logos et contact de booking pour Axiom, producteur et DJ rawstyle belge."
      )
    ),
    title: t("Press kit", "Dossier de presse"),
    intro: t(
      "Everything you need for a line-up or an article. Feel free to use it as is.",
      "Tout ce qu'il faut pour une affiche ou un article. Vous pouvez l'utiliser tel quel."
    ),
    shortBioHeading: t("Short bio", "Biographie courte"),
    shortBio: t(
      "Axiom is the rawstyle project of Alexandre Verrechia, a self-taught producer and DJ from Belgium.",
      "Axiom est le projet rawstyle d'Alexandre Verrechia, producteur et DJ belge autodidacte."
    ),
    longBioHeading: t("Long bio", "Biographie longue"),
    longBio: t(
      "Axiom is the rawstyle project of Alexandre Verrechia, a self-taught producer and DJ from Belgium. He started producing in 2020. His releases include Prison, Nothing to Lose, and Til Sunrise with Vivianity.",
      "Axiom est le projet rawstyle d'Alexandre Verrechia, producteur et DJ belge autodidacte. Il commence la production en 2020. Parmi ses sorties : Prison, Nothing to Lose et Til Sunrise avec Vivianity."
    ),
    photosHeading: t("Photos", "Photos"),
    photos: [],
    logosHeading: t("Logos", "Logos"),
    logos: [
      { label: t("Logo", "Logo"), image: "/axiom-logo.png" },
      { label: t("Mark", "Symbole"), image: "/axiom-mark.png" },
      { label: t("Banner", "Bannière"), image: "/axiom-banner.jpg" },
    ],
    documentsHeading: t("Documents", "Documents"),
    documents: [],
    bookingHeading: t("Booking", "Booking"),
    bookingBody: t(
      "For dates and interviews, get in touch.",
      "Pour une date ou une interview, contactez-moi."
    ),
  },
  figures: {
    orbitalCaption: t(
      "Probability density |ψ₃,₂,₀|² of a hydrogen electron. Each point is drawn from the equation.",
      "Densité de probabilité |ψ₃,₂,₀|² d'un électron de l'atome d'hydrogène. Chaque point est tiré de l'équation."
    ),
    orbitalAlt: t(
      "A cloud of fine points forming two lobes above and below a central ring: the 3d orbital of hydrogen.",
      "Un nuage de points fins formant deux lobes au-dessus et en dessous d'un anneau central : l'orbitale 3d de l'hydrogène."
    ),
    packetCaption: t(
      "A Gaussian wave packet in a box: |ψ|² and the real part of ψ, computed from the box's eigenstates. Move across it to change the moment.",
      "Un paquet d'ondes gaussien dans une boîte : |ψ|² et la partie réelle de ψ, calculés à partir des états propres de la boîte. Déplacez la souris pour changer l'instant."
    ),
    packetAlt: t(
      "A narrow peak in a box, with a faster oscillation drawn around it.",
      "Un pic étroit dans une boîte, avec une oscillation plus rapide tracée autour."
    ),
    regressionCaption: t(
      "Least-squares fit on 40 synthetic points. Hover to see the residuals.",
      "Ajustement par moindres carrés sur 40 points synthétiques. Survolez pour voir les résidus."
    ),
    regressionAlt: t(
      "Scattered points rising from left to right, with a straight line fitted through them.",
      "Des points dispersés qui montent de gauche à droite, avec une droite ajustée qui les traverse."
    ),
    networkCaption: t(
      "Illustrative diagram of a small organization's network, the kind of setup Frog Tech helps with.",
      "Schéma illustratif du réseau d'une petite structure, le type d'installation que Frog Tech accompagne."
    ),
    networkAlt: t(
      "The internet connects to a router, then a switch, which serves a server, Wi-Fi and workstations.",
      "Internet relié à un routeur puis à un commutateur, qui dessert un serveur, le Wi-Fi et des postes."
    ),
    networkLabels: {
      en: ["Internet", "Router", "Switch", "Server", "Wi-Fi", "Workstations"],
      fr: ["Internet", "Routeur", "Commutateur", "Serveur", "Wi-Fi", "Postes"],
    },
    timelineCaption: t(
      "Everything below, on one axis. A dashed bar has no end date set.",
      "Tout ce qui suit, sur un même axe. Une barre en pointillé n'a pas de date de fin renseignée."
    ),
    timelineAlt: t(
      "Horizontal bars by year for each experience and school listed below.",
      "Des barres horizontales par année pour chaque expérience et formation listée ci-dessous."
    ),
    kickCaption: t(
      "A rawstyle-type kick, synthesized for this page: a falling frequency sweep, then clipping. Move across it to read the frequency. Not taken from a track.",
      "Un kick de type rawstyle, synthétisé pour cette page : un balayage de fréquence descendant, puis un écrêtage. Déplacez la souris pour lire la fréquence. Il ne provient pas d'un morceau."
    ),
    kickAlt: t(
      "A waveform with tight, squared-off cycles that widen and shrink over time.",
      "Une forme d'onde aux cycles serrés et écrêtés, qui s'élargissent et diminuent avec le temps."
    ),
    zeroCaption: t("Amplitude at this address: zero.", "Amplitude à cette adresse : zéro."),
    zeroAlt: t("A flat line.", "Une ligne plate."),
  },
  settings: {
    fullName: "Alexandre Verrechia",
    artistName: "Axiom",
    location: t("Liège, Belgium", "Liège, Belgique"),
    summary: t(
      "Engineering student at ULiège, developer at Frog Tech, and rawstyle producer as Axiom.",
      "Étudiant ingénieur à l'ULiège, développeur chez Frog Tech et producteur de rawstyle sous le nom d'Axiom."
    ),
    twitterHandle: "",
    github: "https://github.com/113xA",
    linkedin: "https://www.linkedin.com/in/verrechia-alexandre/",
    uliege: "https://www.uliege.be/",
    axiomSpotify: SPOTIFY_ARTIST,
    axiomSoundcloud: "",
    axiomInstagram: "",
    axiomLinktree: "",
    axiomAppleMusic: "",
    axiomYoutube: "",
    axiomEmail: "",
  },
  ui: {
    navHome: t("Home", "Accueil"),
    navStudies: t("Studies", "Études"),
    navFrogTech: t("Frog Tech", "Frog Tech"),
    navParcours: t("Parcours", "Parcours"),
    navAxiom: t("Axiom", "Axiom"),
    navPress: t("Press kit", "Dossier de presse"),
    navContact: t("Contact", "Contact"),
    skipToContent: t("Skip to content", "Aller au contenu"),
    switchLanguage: t("Lire en français", "Read in English"),
    switchTheme: t("Switch between light and dark", "Basculer entre clair et sombre"),
    languageHint: t("This site is also available in French.", "Ce site existe aussi en français."),
    languageHintAction: t("Lire en français", "Lire en français"),
    dismiss: t("Dismiss", "Fermer"),
    footerRights: t("All rights reserved.", "Tous droits réservés."),
    notFoundTitle: t("This page doesn't exist", "Cette page n'existe pas"),
    notFoundBody: t("The link may be old, or the address mistyped.", "Le lien est peut-être ancien, ou l'adresse mal saisie."),
    notFoundLink: t("Back to the home page", "Retour à l'accueil"),
    formName: t("Name", "Nom"),
    formEmail: t("Email", "E-mail"),
    formMessage: t("Message", "Message"),
    formSend: t("Send", "Envoyer"),
    formSending: t("Sending…", "Envoi…"),
    formSent: t("Thanks, your message arrived.", "Merci, votre message est bien arrivé."),
    formError: t("That didn't work. Please try again.", "Ça n'a pas fonctionné. Veuillez réessayer."),
    formLimited: t("Too many messages for now. Please try again later.", "Trop de messages pour l'instant. Veuillez réessayer plus tard."),
    loadPlayer: t("Load Spotify player", "Charger le lecteur Spotify"),
    playerNotice: t("Loading the player connects to Spotify.", "Charger le lecteur établit une connexion avec Spotify."),
    linkGithub: t("GitHub", "GitHub"),
    linkLinkedin: t("LinkedIn", "LinkedIn"),
    linkSource: t("Source code", "Code source"),
    linkVisit: t("Visit", "Voir"),
    releaseBack: t("All releases", "Toutes les sorties"),
    releaseListen: t("Listen on", "Écouter sur"),
    releaseFeaturing: t("with", "avec"),
    pressDownload: t("Download", "Télécharger"),
    pressPhotoBy: t("Photo:", "Photo :"),
    pressContact: t("Contact form", "Formulaire de contact"),
  },
}
