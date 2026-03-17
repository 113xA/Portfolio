"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

export type Language = "en" | "fr"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  toggleLanguage: () => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

// Translations
const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    "nav.hub": "Hub",
    "nav.opus": "Opus",
    "nav.artist": "113xA",
    "nav.studies": "Studies",
    "nav.venturelab": "Venture Lab",
    "nav.parcours": "Parcours",

    // Hub page
    "hub.greeting": "Hello, I'm",
    "hub.name": "Alexandre Verrechia",
    "hub.subtitle": "Engineering Student & OPUS Co-founder",
    "hub.description": "19-year-old engineering student at ULiège, co-founder of OPUS, and music producer. Building AI-driven web experiences.",
    "hub.sectionTitle": "Choose your path",
    "hub.sectionBody": "Each section represents a different facet of who I am — from technical engineering to creative expression.",
    "hub.parcoursLabel": "View Full Journey",
    "hub.tagline": "Verrechia Alexandre · 19 · ULiège Engineering",
    "hub.heroSubtitle": "Engineering student building AI-driven, complex web experiences and raw, high-energy music projects.",
    "hub.explore": "Explore",
    "hub.card.opus": "AI-Driven Web Studio",
    "hub.card.artist": "DJ & Music Producer",
    "hub.card.studies": "Engineering at ULiège",
    "hub.card.venturelab": "Startup Incubation",

    // Opus page
    "opus.tagline": "Web Design Agency",
    "opus.hero": "We craft digital",
    "opus.heroItalic": "experiences",
    "opus.description": "Transforming ideas into immersive digital realities through design, technology, and strategic thinking.",
    "opus.since": "Since 2024",
    "opus.building": "Building the future of digital",
    "opus.projects": "Projects",
    "opus.satisfaction": "Satisfaction",
    "opus.countries": "Countries",
    "opus.startProject": "Start a project",
    "opus.startProjectDesc": "Let's create something extraordinary together",
    "opus.services": "Services",
    "opus.development": "Development",
    "opus.developmentDesc": "Custom web applications built with cutting-edge technology",
    "opus.design": "Design",
    "opus.designDesc": "Visual identities that capture your brand essence",
    "opus.strategy": "Strategy",
    "opus.strategyDesc": "Data-driven approaches to digital growth",
    "opus.innovation": "Innovation",
    "opus.innovationDesc": "Emerging tech integration and R&D",
    "opus.philosophy": "Philosophy",
    "opus.quote": "Design is not just what it looks like. Design is how it works.",
    "opus.quoteAuthor": "Our guiding principle",
    "opus.portfolio": "Portfolio",
    "opus.selectedWorks": "Selected Works",
    "opus.viewAll": "View All",
    "opus.contact": "Get in touch",
    "opus.contactTitle": "Let's build something amazing",
    "opus.contactDesc": "Have a project in mind? We'd love to hear about it.",
    "opus.formName": "Name",
    "opus.formEmail": "Email",
    "opus.formMessage": "Message",
    "opus.formPlaceholder": "Tell us about your project...",
    "opus.sendMessage": "Send Message",
    "opus.sending": "Sending...",
    "opus.messageSent": "Message Sent!",
    "opus.successMessage": "We'll get back to you soon!",
    "opus.errorMessage": "Something went wrong. Please try again.",

    // Artist page
    "artist.tagline": "Music Producer & DJ",
    "artist.hero": "113xA",
    "artist.description": "Producing favela bass with surgical precision for massive impact. More than a passion — a laboratory for technical design and live energy.",
    "artist.latestRelease": "Latest Release",
    "artist.listenNow": "Listen Now",
    "artist.stats.releases": "Releases",
    "artist.stats.plays": "Plays",
    "artist.stats.listeners": "Listeners",
    "artist.stats.years": "Years",
    "artist.allPlatforms": "All Platforms",
    "artist.connect": "Connect",
    "artist.taglineRaw": "Rawstyle Producer · Belgium",
    "artist.heroBio": "Self-taught rawstyle artist from Belgium. Powerful raw kicks and emotional melodies. Uncompromising energy.",
    "artist.bio1": "113xA is a self-taught rawstyle producer from Belgium, pushing the boundaries of hard dance music with powerful raw kicks and emotional melodies.",
    "artist.bio2": "Each track is crafted to deliver uncompromising energy — blending aggressive distortion with atmospheric breakdowns that hit different.",
    "artist.nowStreaming": "Now Streaming",
    "artist.archive": "Archive",
    "artist.discography": "DISCOGRAPHY",
    "artist.releases_count": "releases",
    "artist.track": "track",
    "artist.tracks": "tracks",
    "artist.about": "About",
    "artist.stats.followers": "Followers",
    "artist.stats.popularity": "Popularity",
    "artist.stats.yearsActive": "Years Active",
    "artist.listenSpotify": "Listen on Spotify",

    // Studies page
    "studies.tagline": "Studies",
    "studies.hero": "Engineering at",
    "studies.heroItalic": "ULiège",
    "studies.description": "A rigorous engineering curriculum blending mathematics, physics, and computer science with hands-on projects that feed directly into how I design and build complex web applications.",
    "studies.coreDisciplines": "Core Disciplines",
    "studies.mathematics": "Mathematics",
    "studies.mathematicsItems": "Analysis, Linear Algebra, Probability & Statistics, Numerical Methods",
    "studies.physics": "Physics & Engineering",
    "studies.physicsItems": "Mechanics, Thermodynamics, Electronics, Signal Processing",
    "studies.cs": "Computer Science",
    "studies.csItems": "Algorithms, Data Structures, Software Engineering, AI & Machine Learning",
    "studies.howItShapes": "How It Shapes My Work",
    "studies.foundationsTitle": "Foundations in Science & Engineering",
    "studies.foundationsDesc": "Courses in analysis, algebra, mechanics, and electronics provide the mental models I use for problem solving in software: breaking down complexity, reasoning about constraints, and designing robust systems.",
    "studies.theoryTitle": "From Theory to Digital Products",
    "studies.theoryDesc": "I map what I learn in class to real projects — using software engineering, optimization, and numerical thinking to design AI-assisted tools and complex web interfaces that stay fast, reliable, and maintainable.",
    "studies.researchTitle": "Research & Critical Thinking",
    "studies.researchDesc": "Academic rigor teaches systematic investigation and evidence-based decision making — skills that directly translate to debugging complex systems and architecting scalable solutions.",

    // Venture Lab page
    "venturelab.tagline": "Venture Lab",
    "venturelab.hero": "Building",
    "venturelab.heroItalic": "OPUS",
    "venturelab.heroSuffix": "with Venture Lab",
    "venturelab.description": "A structured entrepreneurial parcours helping me shape OPUS into a serious studio — from first ideas to real collaborations and long-term vision.",
    "venturelab.completed": "completed",
    "venturelab.inProgress": "in progress",
    "venturelab.upcoming": "upcoming",
    "venturelab.milestones": "Journey Milestones",
    "venturelab.phase1": "Phase 1",
    "venturelab.phase1Title": "Discovering Venture Lab",
    "venturelab.phase1Desc": "Joining the Venture Lab parcours to turn OPUS from an idea into a concrete project, surrounded by mentors and other founders.",
    "venturelab.phase2": "Phase 2",
    "venturelab.phase2Title": "Validating OPUS",
    "venturelab.phase2Desc": "Testing value propositions with real clients, refining the positioning of OPUS as an AI-driven web design studio for complex applications.",
    "venturelab.phase3": "Phase 3",
    "venturelab.phase3Title": "From Concept to Execution",
    "venturelab.phase3Desc": "Translating workshops, feedback, and coaching into real deliverables: design systems, web apps, and product experiments built with OPUS.",
    "venturelab.phase4": "Phase 4",
    "venturelab.phase4Title": "Scaling & Growth",
    "venturelab.phase4Desc": "Expanding OPUS capabilities, building a client portfolio, and establishing sustainable business operations with the skills gained.",
    "venturelab.currentlyInProgress": "Currently in progress",
    "venturelab.keyLearnings": "Key Learnings",
    "venturelab.learning1": "Customer Discovery",
    "venturelab.learning1Desc": "Understanding user needs through interviews and validation",
    "venturelab.learning2": "Business Model Canvas",
    "venturelab.learning2Desc": "Structuring value propositions and revenue streams",
    "venturelab.learning3": "Pitch Craft",
    "venturelab.learning3Desc": "Communicating vision clearly to investors and clients",
    "venturelab.learning4": "Lean Methodology",
    "venturelab.learning4Desc": "Building, measuring, and learning in rapid cycles",

    // Parcours page
    "parcours.tagline": "Journey",
    "parcours.hero": "My Parcours",
    "parcours.description": "From mathematics to music, engineering to entrepreneurship — here's the path that shaped who I am today.",
    "parcours.about": "About Me",
    "parcours.aboutText": "Why choose between freelance agility and agency excellence? At Opus, we break this compromise. As a Civil Engineer and co-founder, my mission is to transform technical complexity into fluid, robust, and aesthetic web solutions.",
    "parcours.whatIBring": "What I Bring to Your Projects",
    "parcours.aiEfficiency": "AI-Augmented Efficiency",
    "parcours.aiEfficiencyDesc": "We automate repetitive development tasks to focus on what matters: your solution's architecture and user experience.",
    "parcours.engineeringRigor": "Engineering Rigor",
    "parcours.engineeringRigorDesc": "I approach every line of code with an analytical and structural mindset. No quick fixes, but systems designed to last and scale.",
    "parcours.technicalCreative": "Technical & Creative Execution",
    "parcours.technicalCreativeDesc": "Producing audio (113xA) in parallel, I see code as composition. Technical precision means nothing without a clear message or emotion.",
    "parcours.experience": "Experience",
    "parcours.education": "Education",
    "parcours.skills": "Skills",
    "parcours.present": "Present",
    "parcours.activities": "Activities",

    // Footer
    "footer.description": "Engineering student at ULiège & co-founder of OPUS, building AI-driven web experiences.",
    "footer.navigation": "Navigation",
    "footer.connect": "Connect",
    "footer.rights": "All rights reserved.",
    "footer.builtWith": "Built with",

    // Admin
    "admin.loginTitle": "Admin access",
    "admin.loginDescBefore": "Enter the admin password to manage content and layout. Default is ",
    "admin.loginDescAfter": " until you change it.",
    "admin.incorrectPassword": "Incorrect password. Please try again.",
    "admin.passwordLabel": "Password",
    "admin.signIn": "Sign in",
    "admin.dashboard": "Admin Dashboard",
    "admin.dashboardDesc": "Manage messages, edit content, and configure your portfolio.",
    "admin.resetDefaults": "Reset to defaults",
    "admin.logout": "Log out",
    "admin.quickLinks": "Quick Links",
    "admin.contactMessages": "Contact Messages",
    "admin.new": "new",
    "admin.total": "total",
    "admin.refresh": "Refresh",
    "admin.markAllRead": "Mark all read",
    "admin.clearAll": "Clear all",
    "admin.noMessages": "No messages yet",
    "admin.noMessagesDesc": "Messages from the OPUS contact form will appear here",
    "admin.replyEmail": "Reply via Email",
    "admin.copied": "Copied!",
    "admin.copyEmail": "Copy Email",
    "admin.delete": "Delete",
    "admin.artistStats": "Artist · Stats",
    "admin.artistStatsDesc": "Update the statistics displayed on the Artist (113xA) page.",
    "admin.releases": "Releases",
    "admin.plays": "Plays (with suffix)",
    "admin.listeners": "Listeners",
    "admin.yearsActive": "Years Active",
    "admin.hubCardSubtitles": "Hub · Card Subtitles",
    "admin.hubCardSubtitlesDesc": "Edit the subtitles shown on the main hub page cards.",
    "admin.opusCard": "OPUS Card",
    "admin.artistCard": "Artist Card",
    "admin.studiesCard": "Studies Card",
    "admin.venturelabCard": "Venture Lab Card",
    "admin.contentEditor": "Content Editor",
    "admin.hubHero": "Hub · Hero Section",
    "admin.taglineLabel": "Tagline",
    "admin.subtitleLabel": "Subtitle",
    "admin.hubBottomSection": "Hub · Bottom Section",
    "admin.titleLabel": "Title",
    "admin.bodyLabel": "Body",
    "admin.parcoursIntro": "Parcours · Intro",
    "admin.settings": "Admin Settings",
    "admin.settingsDescBefore": "Default password is ",
    "admin.settingsDescAfter": ". You can override it here for this browser (stored in localStorage).",
    "admin.newPassword": "New password (min 4 characters)",
    "admin.changePassword": "Change password",
    "admin.saving": "Saving...",
    "admin.saved": "Saved!",
    "admin.saveAll": "Save All Changes",
    "admin.confirmReset": "Reset all content to default values? Your customizations will be lost.",
    "admin.confirmDeleteMessage": "Are you sure you want to delete this message?",
    "admin.confirmDeleteAll": "Are you sure you want to delete ALL messages? This cannot be undone.",
    "admin.passwordUpdated": "Admin password updated for this browser.",
    "admin.justNow": "Just now",
  },
  fr: {
    // Navigation
    "nav.hub": "Accueil",
    "nav.opus": "Opus",
    "nav.artist": "113xA",
    "nav.studies": "Études",
    "nav.venturelab": "Venture Lab",
    "nav.parcours": "Parcours",

    // Hub page
    "hub.greeting": "Bonjour, je suis",
    "hub.name": "Alexandre Verrechia",
    "hub.subtitle": "Étudiant Ingénieur & Co-fondateur d'OPUS",
    "hub.description": "Étudiant ingénieur de 19 ans à l'ULiège, co-fondateur d'OPUS et producteur musical. Création d'expériences web boostées à l'IA.",
    "hub.sectionTitle": "Choisissez votre chemin",
    "hub.sectionBody": "Chaque section représente une facette différente de qui je suis — de l'ingénierie technique à l'expression créative.",
    "hub.parcoursLabel": "Voir le Parcours Complet",
    "hub.tagline": "Verrechia Alexandre · 19 · Ingénieur à l'ULiège",
    "hub.heroSubtitle": "Étudiant ingénieur créant des expériences web complexes boostées à l'IA et des projets musicaux bruts haute énergie.",
    "hub.explore": "Explorer",
    "hub.card.opus": "Studio Web IA",
    "hub.card.artist": "DJ & Producteur",
    "hub.card.studies": "Ingénieur à l'ULiège",
    "hub.card.venturelab": "Incubation Startup",

    // Opus page
    "opus.tagline": "Agence Web Design",
    "opus.hero": "Nous créons des",
    "opus.heroItalic": "expériences",
    "opus.description": "Transformer les idées en réalités numériques immersives grâce au design, à la technologie et à la réflexion stratégique.",
    "opus.since": "Depuis 2024",
    "opus.building": "Construire le futur du digital",
    "opus.projects": "Projets",
    "opus.satisfaction": "Satisfaction",
    "opus.countries": "Pays",
    "opus.startProject": "Démarrer un projet",
    "opus.startProjectDesc": "Créons ensemble quelque chose d'extraordinaire",
    "opus.services": "Services",
    "opus.development": "Développement",
    "opus.developmentDesc": "Applications web sur mesure avec les technologies de pointe",
    "opus.design": "Design",
    "opus.designDesc": "Identités visuelles qui capturent l'essence de votre marque",
    "opus.strategy": "Stratégie",
    "opus.strategyDesc": "Approches data-driven pour la croissance digitale",
    "opus.innovation": "Innovation",
    "opus.innovationDesc": "Intégration de technologies émergentes et R&D",
    "opus.philosophy": "Philosophie",
    "opus.quote": "Le design n'est pas seulement ce à quoi ça ressemble. Le design c'est comment ça fonctionne.",
    "opus.quoteAuthor": "Notre principe directeur",
    "opus.portfolio": "Portfolio",
    "opus.selectedWorks": "Travaux Sélectionnés",
    "opus.viewAll": "Voir Tout",
    "opus.contact": "Nous contacter",
    "opus.contactTitle": "Construisons quelque chose d'incroyable",
    "opus.contactDesc": "Vous avez un projet en tête ? Nous serions ravis d'en discuter.",
    "opus.formName": "Nom",
    "opus.formEmail": "Email",
    "opus.formMessage": "Message",
    "opus.formPlaceholder": "Parlez-nous de votre projet...",
    "opus.sendMessage": "Envoyer",
    "opus.sending": "Envoi...",
    "opus.messageSent": "Message Envoyé !",
    "opus.successMessage": "Nous reviendrons vers vous rapidement !",
    "opus.errorMessage": "Une erreur s'est produite. Veuillez réessayer.",

    // Artist page
    "artist.tagline": "Producteur & DJ",
    "artist.hero": "113xA",
    "artist.description": "Production de favela bass avec précision chirurgicale pour un impact massif. Plus qu'une passion — un laboratoire de conception technique et d'énergie live.",
    "artist.latestRelease": "Dernier Titre",
    "artist.listenNow": "Écouter",
    "artist.stats.releases": "Sorties",
    "artist.stats.plays": "Écoutes",
    "artist.stats.listeners": "Auditeurs",
    "artist.stats.years": "Années",
    "artist.allPlatforms": "Toutes les Plateformes",
    "artist.connect": "Me Suivre",
    "artist.taglineRaw": "Producteur Rawstyle · Belgique",
    "artist.heroBio": "Artiste rawstyle autodidacte de Belgique. Des kicks raw puissants et des mélodies émotionnelles. Énergie sans compromis.",
    "artist.bio1": "113xA est un producteur rawstyle autodidacte de Belgique, repoussant les limites de la hard dance avec des kicks raw puissants et des mélodies émotionnelles.",
    "artist.bio2": "Chaque morceau est conçu pour délivrer une énergie sans compromis — mêlant distorsion agressive et breakdowns atmosphériques qui touchent différemment.",
    "artist.nowStreaming": "En écoute",
    "artist.archive": "Archives",
    "artist.discography": "DISCOGRAPHIE",
    "artist.releases_count": "sorties",
    "artist.track": "piste",
    "artist.tracks": "pistes",
    "artist.about": "À propos",
    "artist.stats.followers": "Abonnés",
    "artist.stats.popularity": "Popularité",
    "artist.stats.yearsActive": "Années d'activité",
    "artist.listenSpotify": "Écouter sur Spotify",

    // Studies page
    "studies.tagline": "Études",
    "studies.hero": "Ingénieur à",
    "studies.heroItalic": "l'ULiège",
    "studies.description": "Un cursus d'ingénieur rigoureux mêlant mathématiques, physique et informatique avec des projets pratiques qui alimentent directement ma façon de concevoir et construire des applications web complexes.",
    "studies.coreDisciplines": "Disciplines Fondamentales",
    "studies.mathematics": "Mathématiques",
    "studies.mathematicsItems": "Analyse, Algèbre Linéaire, Probabilités & Statistiques, Méthodes Numériques",
    "studies.physics": "Physique & Ingénierie",
    "studies.physicsItems": "Mécanique, Thermodynamique, Électronique, Traitement du Signal",
    "studies.cs": "Informatique",
    "studies.csItems": "Algorithmes, Structures de Données, Génie Logiciel, IA & Machine Learning",
    "studies.howItShapes": "Comment Cela Façonne Mon Travail",
    "studies.foundationsTitle": "Fondations en Science & Ingénierie",
    "studies.foundationsDesc": "Les cours d'analyse, d'algèbre, de mécanique et d'électronique fournissent les modèles mentaux que j'utilise pour résoudre des problèmes en développement : décomposer la complexité, raisonner sur les contraintes et concevoir des systèmes robustes.",
    "studies.theoryTitle": "De la Théorie aux Produits Digitaux",
    "studies.theoryDesc": "Je transpose ce que j'apprends en cours dans des projets réels — utilisant le génie logiciel, l'optimisation et la pensée numérique pour concevoir des outils assistés par IA et des interfaces web complexes qui restent rapides, fiables et maintenables.",
    "studies.researchTitle": "Recherche & Esprit Critique",
    "studies.researchDesc": "La rigueur académique enseigne l'investigation systématique et la prise de décision basée sur les preuves — des compétences qui se traduisent directement dans le débogage de systèmes complexes et l'architecture de solutions scalables.",

    // Venture Lab page
    "venturelab.tagline": "Venture Lab",
    "venturelab.hero": "Construire",
    "venturelab.heroItalic": "OPUS",
    "venturelab.heroSuffix": "avec Venture Lab",
    "venturelab.description": "Un parcours entrepreneurial structuré m'aidant à transformer OPUS en un studio sérieux — des premières idées aux vraies collaborations et à la vision long terme.",
    "venturelab.completed": "complété",
    "venturelab.inProgress": "en cours",
    "venturelab.upcoming": "à venir",
    "venturelab.milestones": "Étapes du Parcours",
    "venturelab.phase1": "Phase 1",
    "venturelab.phase1Title": "Découverte de Venture Lab",
    "venturelab.phase1Desc": "Rejoindre le parcours Venture Lab pour transformer OPUS d'une idée en projet concret, entouré de mentors et d'autres fondateurs.",
    "venturelab.phase2": "Phase 2",
    "venturelab.phase2Title": "Validation d'OPUS",
    "venturelab.phase2Desc": "Tester les propositions de valeur avec de vrais clients, affiner le positionnement d'OPUS en tant que studio web IA pour applications complexes.",
    "venturelab.phase3": "Phase 3",
    "venturelab.phase3Title": "Du Concept à l'Exécution",
    "venturelab.phase3Desc": "Traduire les workshops, retours et coaching en livrables réels : design systems, web apps et expérimentations produit construites avec OPUS.",
    "venturelab.phase4": "Phase 4",
    "venturelab.phase4Title": "Croissance & Scale",
    "venturelab.phase4Desc": "Étendre les capacités d'OPUS, construire un portfolio clients et établir des opérations business durables avec les compétences acquises.",
    "venturelab.currentlyInProgress": "Actuellement en cours",
    "venturelab.keyLearnings": "Apprentissages Clés",
    "venturelab.learning1": "Découverte Client",
    "venturelab.learning1Desc": "Comprendre les besoins utilisateurs via interviews et validation",
    "venturelab.learning2": "Business Model Canvas",
    "venturelab.learning2Desc": "Structurer propositions de valeur et sources de revenus",
    "venturelab.learning3": "Art du Pitch",
    "venturelab.learning3Desc": "Communiquer clairement la vision aux investisseurs et clients",
    "venturelab.learning4": "Méthodologie Lean",
    "venturelab.learning4Desc": "Construire, mesurer et apprendre en cycles rapides",

    // Parcours page
    "parcours.tagline": "Parcours",
    "parcours.hero": "Mon Parcours",
    "parcours.description": "Des mathématiques à la musique, de l'ingénierie à l'entrepreneuriat — voici le chemin qui a façonné qui je suis aujourd'hui.",
    "parcours.about": "À Propos de Moi",
    "parcours.aboutText": "Pourquoi choisir entre l'agilité d'un freelance et l'excellence d'une agence ? Chez Opus, nous brisons ce compromis. En tant qu'Ingénieur Civil et co-fondateur, ma mission est de transformer la complexité technique en solutions web fluides, robustes et esthétiques.",
    "parcours.whatIBring": "Ce Que J'apporte à Vos Projets",
    "parcours.aiEfficiency": "Efficacité Augmentée par l'IA",
    "parcours.aiEfficiencyDesc": "Nous automatisons les tâches répétitives du développement pour nous concentrer sur l'essentiel : l'architecture de votre solution et l'expérience utilisateur.",
    "parcours.engineeringRigor": "Rigueur d'Ingénieur",
    "parcours.engineeringRigorDesc": "J'aborde chaque ligne de code avec une approche analytique et structurelle. Pas de quick fixes, mais des systèmes conçus pour durer et passer à l'échelle.",
    "parcours.technicalCreative": "Exécution Technique & Créative",
    "parcours.technicalCreativeDesc": "Produisant de l'audio (113xA) en parallèle, je vois le code comme une composition. La précision technique n'est rien sans un message ou une émotion claire.",
    "parcours.experience": "Expérience",
    "parcours.education": "Formation",
    "parcours.skills": "Compétences",
    "parcours.present": "Présent",
    "parcours.activities": "Activités",

    // Footer
    "footer.description": "Étudiant ingénieur à l'ULiège & co-fondateur d'OPUS, créant des expériences web boostées à l'IA.",
    "footer.navigation": "Navigation",
    "footer.connect": "Me Suivre",
    "footer.rights": "Tous droits réservés.",
    "footer.builtWith": "Développé avec",

    // Admin
    "admin.loginTitle": "Accès admin",
    "admin.loginDescBefore": "Entrez le mot de passe admin pour gérer le contenu et la mise en page. Par défaut c'est ",
    "admin.loginDescAfter": " jusqu'à ce que vous le changiez.",
    "admin.incorrectPassword": "Mot de passe incorrect. Veuillez réessayer.",
    "admin.passwordLabel": "Mot de passe",
    "admin.signIn": "Se connecter",
    "admin.dashboard": "Tableau de bord admin",
    "admin.dashboardDesc": "Gérez les messages, modifiez le contenu et configurez votre portfolio.",
    "admin.resetDefaults": "Réinitialiser",
    "admin.logout": "Se déconnecter",
    "admin.quickLinks": "Liens rapides",
    "admin.contactMessages": "Messages de contact",
    "admin.new": "nouveau",
    "admin.total": "total",
    "admin.refresh": "Actualiser",
    "admin.markAllRead": "Tout marquer comme lu",
    "admin.clearAll": "Tout supprimer",
    "admin.noMessages": "Aucun message pour l'instant",
    "admin.noMessagesDesc": "Les messages du formulaire de contact OPUS apparaîtront ici",
    "admin.replyEmail": "Répondre par e-mail",
    "admin.copied": "Copié !",
    "admin.copyEmail": "Copier l'e-mail",
    "admin.delete": "Supprimer",
    "admin.artistStats": "Artiste · Statistiques",
    "admin.artistStatsDesc": "Mettez à jour les statistiques affichées sur la page Artiste (113xA).",
    "admin.releases": "Sorties",
    "admin.plays": "Écoutes (avec suffixe)",
    "admin.listeners": "Auditeurs",
    "admin.yearsActive": "Années d'activité",
    "admin.hubCardSubtitles": "Hub · Sous-titres des cartes",
    "admin.hubCardSubtitlesDesc": "Modifiez les sous-titres affichés sur les cartes de la page principale.",
    "admin.opusCard": "Carte OPUS",
    "admin.artistCard": "Carte Artiste",
    "admin.studiesCard": "Carte Études",
    "admin.venturelabCard": "Carte Venture Lab",
    "admin.contentEditor": "Éditeur de contenu",
    "admin.hubHero": "Hub · Section Héro",
    "admin.taglineLabel": "Accroche",
    "admin.subtitleLabel": "Sous-titre",
    "admin.hubBottomSection": "Hub · Section du bas",
    "admin.titleLabel": "Titre",
    "admin.bodyLabel": "Corps",
    "admin.parcoursIntro": "Parcours · Intro",
    "admin.settings": "Paramètres admin",
    "admin.settingsDescBefore": "Le mot de passe par défaut est ",
    "admin.settingsDescAfter": ". Vous pouvez le remplacer ici pour ce navigateur (stocké dans localStorage).",
    "admin.newPassword": "Nouveau mot de passe (min 4 caractères)",
    "admin.changePassword": "Changer le mot de passe",
    "admin.saving": "Sauvegarde...",
    "admin.saved": "Sauvegardé !",
    "admin.saveAll": "Sauvegarder tout",
    "admin.confirmReset": "Réinitialiser tout le contenu aux valeurs par défaut ? Vos personnalisations seront perdues.",
    "admin.confirmDeleteMessage": "Êtes-vous sûr de vouloir supprimer ce message ?",
    "admin.confirmDeleteAll": "Êtes-vous sûr de vouloir supprimer TOUS les messages ? Cette action est irréversible.",
    "admin.passwordUpdated": "Mot de passe admin mis à jour pour ce navigateur.",
    "admin.justNow": "À l'instant",
  },
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Check localStorage
    const savedLang = localStorage.getItem("portfolio-language") as Language
    if (savedLang && (savedLang === "en" || savedLang === "fr")) {
      setLanguageState(savedLang)
    } else {
      // Auto-detect from browser
      const browserLang = navigator.language.toLowerCase()
      if (browserLang.startsWith("fr")) {
        setLanguageState("fr")
      }
    }
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("portfolio-language", language)
      document.documentElement.lang = language
    }
  }, [language, mounted])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
  }

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === "en" ? "fr" : "en"))
  }

  const t = (key: string): string => {
    return translations[language][key] || key
  }

  const contextValue: LanguageContextType = {
    language,
    setLanguage,
    toggleLanguage,
    t,
  }

  return <LanguageContext.Provider value={contextValue}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
