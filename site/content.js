// All text of the site, in English and French.
const L = (en, fr) => ({en, fr});
export const UI = {
  inside: L('Press a part to open its chapter, or pull it along the rails', 'Appuyez sur une pièce pour ouvrir son chapitre, ou tirez-la sur les rails'), openIt: L('Open the chapter', 'Ouvrir le chapitre'), last: L('Where to find me', 'Où me trouver'), again: L('Back to the start', 'Revenir au début'), speed: L('Show frame rate', 'Afficher la fluidité'),
  credits: L('Photo credits for Bird Journal', 'Crédits photo de Bird Journal'),
  photos: L('Tufted Duck: Alexis Lours, CC BY 4.0. Western Marsh Harrier: Pierre-Marie Epiney, CC BY-SA 2.0. Eurasian Magpie: Alexis Lours, CC BY 4.0. Northern Lapwing: Andreas Trepte, CC BY-SA 2.5. European Robin: Francis C. Franklin, CC BY-SA 3.0. Eurasian Blue Tit: Sławek Staszczuk, CC BY-SA 3.0. Grey Heron: Bengt Nyman, CC BY 2.0. Eurasian Chaffinch: MichaelMaggs, edited by Arad, CC BY-SA 2.5. Mallard: Rolf Dietrich Brecher, CC BY 2.0. Common Blackbird: Hobbyfotowiki, CC0. All cropped and reduced.', 'Fuligule morillon : Alexis Lours, CC BY 4.0. Busard des roseaux : Pierre-Marie Epiney, CC BY-SA 2.0. Pie bavarde : Alexis Lours, CC BY 4.0. Vanneau huppé : Andreas Trepte, CC BY-SA 2.5. Rougegorge familier : Francis C. Franklin, CC BY-SA 3.0. Mésange bleue : Sławek Staszczuk, CC BY-SA 3.0. Héron cendré : Bengt Nyman, CC BY 2.0. Pinson des arbres : MichaelMaggs, retouché par Arad, CC BY-SA 2.5. Canard colvert : Rolf Dietrich Brecher, CC BY 2.0. Merle noir : Hobbyfotowiki, CC0. Toutes recadrées et réduites.'),
  shots: L('The screenshots show the real tools with invented data. The calendar behind EventChecker is a stand-in.', 'Les captures montrent les vrais outils avec des données inventées. L’agenda derrière EventChecker est une imitation.'),
  sketch: L('A drawing to play with, not the real plan.', 'Un dessin à manipuler, pas le vrai plan.'), extract: L('30-second extract', 'Extrait de 30 secondes'), contact: L('Contact', 'Contact'),
  no3d: L('This browser cannot show live 3D, so you see a picture of the device.', 'Ce navigateur ne peut pas afficher la 3D en direct : vous voyez une image de l’appareil.'),
  toys: {code: L('Press the board', 'Appuyez sur la carte'), study: L('Spin the wheel', 'Faites tourner la roue'), axiom: L('Press the speaker', 'Appuyez sur le haut-parleur'), fest: L('Press the lamps, or draw across them', 'Appuyez sur les lampes, ou glissez dessus'), past: L('Press a module', 'Appuyez sur un module')},
  canvas: L('The device in 3D. Left and right arrows turn it, or use the part in front of you. Enter presses the part.', 'L’appareil en 3D. Les flèches gauche et droite le tournent, ou actionnent la pièce devant vous. Entrée appuie sur la pièce.'),
  h1: 'Alexandre Verrechia',
  lead: L('Engineering student in Liège. I write software, run the technical side of a festival and make rawstyle as Axiom.', 'Étudiant ingénieur à Liège. Je développe des logiciels, je dirige la technique d’un festival et je produis du rawstyle sous le nom d’Axiom.'),
  hint: L('Turn it, twist the dial, or scroll', 'Tournez-le, actionnez la molette ou défilez'), hintTall: L('Swipe to turn it, scroll to open it', 'Glissez pour le tourner, défilez pour l’ouvrir'),
  turn: L('Turn the device', 'Tourner l’appareil'), dial: L('Open the device', 'Ouvrir l’appareil'), lights: L('Studio lights', 'Lumières du studio'), sound: L('Interface sounds', 'Sons de l’interface'), down: L('More below', 'La suite plus bas'),
  board: L('Press a chip to send a signal', 'Appuyez sur une puce pour envoyer un signal'), wheel: L('Spin the wheel', 'Faites tourner la roue'), wheelName: L('Year', 'Année'),
  cone: L('Push the cone, or play with the track', 'Poussez la membrane ou jouez avec le morceau'), loops: L('Loops', 'Boucles'), filter: L('Filter', 'Filtre'), length: L('Length', 'Longueur'), loop: L('Loop', 'Boucle'),
  desk: L('Touch the lamps to light them', 'Pointez les lampes pour les allumer'), level: L('Level', 'Niveau'), warmth: L('Warmth', 'Chaleur'), scenes: L('Lighting', 'Éclairage'), sceneNames: [L('Wave', 'Vague'), L('Chase', 'Chenillard'), L('Rings', 'Anneaux'), L('All', 'Tout'), L('By hand', 'À la main')],
  pull: L('Pull out a module', 'Sortez un module'),
  next: L('Next chapter', 'Chapitre suivant'), home: L('Back to the device', 'Retour à l’appareil'),
  years: L('The next three years', 'Les trois prochaines années'),
  play: L('Play', 'Écouter'), stop: L('Stop', 'Arrêter'), code: L('Code on GitHub', 'Code sur GitHub'),
  seek: L('Position in the track', 'Position dans le morceau'), today: L('Today', 'Aujourd’hui'), menu: L('Menu', 'Menu'), close: L('Close', 'Fermer'), chapters: L('Chapters', 'Chapitres'), language: L('Language', 'Langue')
};
const SPOTIFY = 'https://open.spotify.com/artist/08y9D7IfS2J2n25PhNdEDm', SOUNDCLOUD = 'https://soundcloud.com/axiom-raw';
// key = part of the device; focus = where the subject sits in the still (0 to 1)
export const CHAPTERS = [
  {key: 'code', clip: 'sweep', rest: 12, slug: 'code', focus: [.60, .5], focusTall: .56, name: L('Code projects', 'Projets de code'), short: L('Frog Tech and personal tools', 'Frog Tech et outils personnels'),
    intro: L('I am a volunteer developer at Frog Tech, a non-profit in Liège. On my own I build small tools for specific needs: a DJ’s library, a birdwatcher’s notes, a calendar.', 'Je suis développeur bénévole chez Frog Tech, une ASBL liégeoise. À côté, je développe de petits outils pour des besoins précis : la bibliothèque d’un DJ, les notes d’un ornithologue, un agenda.'),
    rows: [
      {h: 'Frog Tech', p: L('A non-profit in Liège. I write code there as a volunteer.', 'Une ASBL à Liège. J’y développe bénévolement.'), m: '', scr: 'code'},
      {h: 'Assolement', p: L('My project for the numerical optimisation course: what to sow on an 80-hectare family farm over three years.', 'Mon projet du cours d’optimisation numérique : que semer pendant trois ans dans une ferme familiale de 80 hectares.'), m: 'Julia, JuMP, Gurobi', scr: 'field', facts: [
        [L('Problem', 'Problème'), L('Land, summer water and autumn labour all run short, and a crop cannot return too soon to the same field.', 'La terre, l’eau d’été et la main-d’œuvre d’automne manquent, et une culture ne peut pas revenir trop vite sur la même parcelle.')],
        [L('Choice', 'Choix'), L('One linear programme for everything. Three rules make it a rotation: a delay before a crop returns, a cereal before potatoes, and a tenth of the land in legumes.', 'Un seul programme linéaire pour tout. Trois règles en font une rotation : un délai avant le retour d’une culture, une céréale avant les pommes de terre et un dixième des terres en légumineuses.')],
        [L('Result', 'Résultat'), L('A healthy rotation costs 4.8% of the margin, and the legumes are the most expensive rule. Of three investments tested, only renting more land pays off.', 'Une rotation saine coûte 4,8 % de la marge, et la règle des légumineuses est la plus chère. Des trois investissements étudiés, seule la location de terre est rentable.')]
      ]},
      {h: L('Axiom mask', 'Masque Axiom'), scr: 'mask', p: L('A 3D-printed mask to play in as Axiom. The slots run from the chin to the forehead, so the decks stay in sight when I look down.', 'Un masque imprimé en 3D pour jouer sous le nom d’Axiom. Les fentes vont du menton au front : les platines restent visibles quand je baisse les yeux.'), m: 'OpenSCAD',
        facts: [[L('Slots', 'Fentes'), L('21 slots of 3.2 mm, with 2.6 mm of plastic between them', '21 fentes de 3,2 mm, séparées par 2,6 mm de plastique')], [L('Fit', 'Port'), L('Two strap slots on each side, and a notch for the earphone cable', 'Deux passages d’élastique de chaque côté et une encoche pour le câble des écouteurs')], [L('Printing', 'Impression'), L('155 × 219 × 115 mm, in one piece, without supports', '155 × 219 × 115 mm, en une pièce, sans supports')]]},
      {h: 'autotag', p: L('Fills in track metadata before a mix.', 'Complète les métadonnées des morceaux avant un mix.'), m: 'Rust', scr: 'tag', img: 'assets/shot-autotag.webp', alt: L('autotag: a track with its proposed title, artist, album and cover', 'autotag : un morceau avec le titre, l’artiste, l’album et la pochette proposés'), a: 'https://github.com/113xA/autotag'},
      {h: 'Bird Journal', p: L('A notebook for bird sightings.', 'Un carnet pour noter ses observations d’oiseaux.'), m: 'TypeScript', scr: 'bird', img: 'assets/shot-bird.webp', alt: L('Bird Journal: the journal with the latest sightings', 'Bird Journal : le journal avec les dernières observations'), a: 'https://github.com/113xA/Bird-Journal'},
      {h: 'EventChecker', p: L('A browser extension that ticks off Google Calendar events. In progress.', 'Une extension pour cocher les événements de Google Agenda. En cours.'), m: 'JavaScript', scr: 'events', img: 'assets/shot-events.webp', alt: L('EventChecker: a week in a calendar, with the finished events ticked off', 'EventChecker : une semaine d’agenda, avec les événements terminés cochés'), a: 'https://github.com/113xA/EventChecker'}
    ]},
  {key: 'study', clip: 'spin', rest: 0, slug: 'studies', focus: [.80, .5], focusTall: .76, name: L('Studies', 'Études'), short: L('Engineering, then data science', 'Ingénierie, puis science des données'),
    intro: L('Third year of a bachelor’s in engineering at the University of Liège. From 2027, a master’s in data science. Between its two years I would like to do an internship abroad, in artificial intelligence.', 'Troisième année du bachelier ingénieur civil à l’Université de Liège. À partir de 2027, un master en science des données. Entre les deux années du master, je voudrais faire un stage à l’étranger, en intelligence artificielle.'),
    rows: [], steps: [
      {when: '2026 – 2027', h: L('Bachelor’s in engineering', 'Bachelier ingénieur civil'), p: L('Third and last year, University of Liège. In Belgium, “ingénieur civil” is a university engineering degree, not civil engineering.', 'Troisième et dernière année, Université de Liège.')},
      {when: '2027 – 2028', h: L('Master’s in data science', 'Master en science des données'), p: L('First year of two.', 'Première année.'), hot: true, then: [L('Summer 2028', 'Été 2028'), L('Internship abroad in AI', 'Stage en IA à l’étranger'), L('Between the two years of the master’s. I am looking for a host company.', 'Entre les deux années de master. Je cherche une entreprise d’accueil.')]},
      {when: '2028 – 2029', h: L('Master’s in data science', 'Master en science des données'), p: L('Second and last year.', 'Deuxième et dernière année.')}
    ]},
  {key: 'axiom', clip: 'cone', rest: 2, slug: 'axiom', focus: [.72, .5], focusTall: .74, name: L('Axiom', 'Axiom'), short: L('DJ and rawstyle producer', 'DJ et producteur rawstyle'),
    intro: L('Axiom is my stage name. I am a self-taught DJ and rawstyle producer. I play every hard style, on CDJ and XDJ, in clubs, festivals and student parties in Belgium and nearby.', 'Axiom est mon nom de scène. Je suis DJ et producteur de rawstyle autodidacte. Je joue tous les genres hard, sur CDJ et XDJ, en club, en festival et en soirée étudiante, en Belgique et dans les pays voisins.'), sound: true,
    covers: [
      {img: 'assets/power.jpg', h: 'Power', p: L('Axiom, unreleased', 'Axiom, inédit')},
      {img: 'assets/counting-days.jpg', h: 'Counting Days', p: L('Axiom and Vivianity', 'Axiom et Vivianity'), a: 'https://open.spotify.com/track/4VnS8N894SvEEuEpk8KMdy'}
    ],
    rows: [
      {h: 'Prison', p: 'Axiom', a: 'https://open.spotify.com/track/1jtUezNYVV4ZI16yYc8W9f'},
      {h: 'Nothing To Lose', p: 'Axiom', a: 'https://open.spotify.com/track/0LaivRikDNK6ZnPOqqWtia'},
      {h: 'Til Sunrise', p: L('Vivianity and Axiom', 'Vivianity et Axiom'), a: 'https://open.spotify.com/track/0Jl1KljM2JgIAiLpy5VEMi'},
      {h: 'Paradise Is A Lie', p: L('Vivianity, Axiom remix', 'Vivianity, remix d’Axiom'), a: 'https://open.spotify.com/track/0Rrs0b8elMRQPLCi1Auw4k'}
    ], more: [[L('Listen on Spotify', 'Écouter sur Spotify'), SPOTIFY], ['SoundCloud', SOUNDCLOUD], ['Instagram', 'https://instagram.com/axiom.raw'], ['TikTok', 'https://tiktok.com/@axiom.raw']]},
  {key: 'fest', slug: 'unifestival', focus: [.62, .5], focusTall: .74, name: L('Unifestival', 'Unifestival'), short: L('Technical director, 2027', 'Directeur technique, 2027'),
    intro: L('Technical director of Unifestival 2027, a free student festival in Liège. I am responsible for the stage, sound and lighting.', 'Directeur technique d’Unifestival 2027, un festival étudiant gratuit à Liège. Je suis responsable de la scène, du son et de la lumière.'), plan: true,
    rows: [
      {h: L('The festival', 'Le festival'), p: L('It takes place on the Sart-Tilman campus, every year on the first Thursday of October. In 2026 it had three stages, 25 artists and more than 20,000 visitors. Work on the 2027 edition has just started.', 'Il a lieu sur le campus du Sart-Tilman, chaque année le premier jeudi d’octobre. En 2026 : trois scènes, 25 artistes et plus de 20 000 visiteurs. La préparation de l’édition 2027 vient de commencer.'), whole: true},
      {h: L('Stage', 'Scène'), p: L('What gets built, where it goes and what it has to carry.', 'Ce qu’on monte, où, et ce que ça doit porter.'), m: ''},
      {h: L('Sound and light', 'Son et lumière'), p: L('Technical needs, comparison of suppliers, planning with the artists.', 'Besoins techniques, comparaison des prestataires, préparation avec les artistes.'), m: ''}
    ]},
  {key: 'past', clip: 'pull', rest: 18, slug: 'earlier', focus: [.78, .5], focusTall: .64, name: L('Earlier experience', 'Expériences précédentes'), short: L('VentureLab, N-HiTec, Belenos', 'VentureLab, N-HiTec, Belenos'),
    intro: L('Before that: a start-up, a year in a junior enterprise and a mini-enterprise at school.', 'Avant cela : une start-up, un an dans une junior-entreprise et une mini-entreprise à l’école.'), 
    rows: [
      {h: 'VentureLab', p: L('2026. Co-founder of Opus, digital tools built with AI, at this start-up incubator in Liège. I have since left the project.', '2026. Cofondateur d’Opus (outils numériques à base d’IA), dans cet incubateur de start-up liégeois. J’ai depuis quitté le projet.'), m: ''},
      {h: 'N-HiTec', p: L('2024 – 2025. Developer for a year in this junior enterprise, run by students at the University of Liège.', '2024 – 2025. Développeur pendant un an dans cette junior-entreprise, gérée par des étudiants de l’Université de Liège.'), a: 'https://nhitec.com/'},
      {h: 'Belenos', p: L('Finance director of a mini-enterprise at my secondary school, Institut Sainte-Marie in Huy.', 'Directeur financier d’une mini-entreprise dans mon école secondaire, l’Institut Sainte-Marie à Huy.'), m: ''}
    ]}
];
export const LINKS = [['alex113xa@gmail.com', 'mailto:alex113xa@gmail.com'], ['LinkedIn', 'https://www.linkedin.com/in/alexverr/'], ['GitHub', 'https://github.com/113xA'], ['Spotify', SPOTIFY], ['SoundCloud', SOUNDCLOUD]];
