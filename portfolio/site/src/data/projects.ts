import type { ImageMetadata } from 'astro';
import type { Lang } from './i18n';

import ccCover from '../assets/concept-chassis/amb-salle.webp';
import mmCover from '../assets/maison-mariage/motif-vert.jpg';
import giCover from '../assets/ginga/ginga-carte.webp';
import clCover from '../assets/cleuber-carlos/site-hero.webp';
import cseCover from '../assets/cse/cse-hero.webp';
import nousCover from '../assets/nous/accueil.webp';

type T = Record<Lang, string>;

export interface Project {
  slug: string;
  name: string;
  /** Where the visa stamp says the project happened. */
  place: T;
  /** One line for the home page. */
  line: T;
  context: T;
  role: T;
  deliverables: Record<Lang, string[]>;
  url?: string;
  cover: ImageMetadata;
  coverAlt: T;
  /** Colours of the project world: background, ink, accent. */
  world: { bg: string; ink: string; accent: string };
  description: T;
  /** Opening statement on the one-page version: kicker, then a line where *words* are highlighted. */
  pitch?: { kick: T; text: T; hl: string[] };
}

const all: Project[] = [
  {
    slug: 'concept-chassis',
    name: 'Concept Chassis',
    place: { fr: 'Asse · Belgique', en: 'Asse · Belgium' },
    line: {
      fr: 'Fenêtres, portes et volets sur mesure. Une marque et un site qui amènent des demandes de devis.',
      en: 'Made-to-measure windows, doors and shutters. A brand and a site that bring in quote requests.',
    },
    context: {
      fr: 'Concept Chassis pose des fenêtres, portes et volets sur mesure à Asse, en Belgique. Le site devait amener des demandes de devis en Flandre et à Bruxelles.',
      en: 'Concept Chassis fits made-to-measure windows, doors and shutters in Asse, Belgium. The site had to bring in quote requests from Flanders and Brussels.',
    },
    role: {
      fr: 'Identité, site, configurateur, catalogue et vidéo : tout, du logo à la mise en ligne.',
      en: 'Identity, site, configurator, catalogue and video: everything, from logo to launch.',
    },
    deliverables: {
      fr: [
        'Logo redessiné en vectoriel et charte graphique',
        'Site en français et en néerlandais, avec 26 pages par ville et par produit',
        'Configurateur : matériau, couleur et vitrage, repris dans la demande de devis',
        'Catalogue PDF de 6 pages',
        'Modèles de posts et Reel de 21 secondes',
      ],
      en: [
        'Logo redrawn as vector, plus brand guidelines',
        'Site in French and Dutch, with 26 pages by town and product',
        'Configurator: material, colour and glazing, carried into the quote request',
        '6-page PDF catalogue',
        'Post templates and a 21-second Reel',
      ],
    },
    url: 'https://concept-chassis.netlify.app',
    cover: ccCover,
    coverAlt: {
      fr: 'Salle à manger lumineuse avec de grandes fenêtres anthracite donnant sur un jardin.',
      en: 'Bright dining room with large anthracite windows opening onto a garden.',
    },
    pitch: { kick: { fr: 'Identité + site', en: 'Identity + website' }, text: { fr: 'Une marque et un site faits pour *décrocher des devis*.', en: 'A brand and a site built to *bring in quote requests*.' }, hl: ['#F3E255', '#7FD1FF'] },
    world: { bg: '#253262', ink: '#F4F2EC', accent: '#F3E255' },
    description: {
      fr: 'Identité, site FR/NL avec configurateur, catalogue et Reel pour Concept Chassis, fenêtres sur mesure en Belgique.',
      en: 'Identity, FR/NL website with configurator, catalogue and Reel for Concept Chassis, made-to-measure windows in Belgium.',
    },
  },
  {
    slug: 'maison-mariage',
    name: 'Maison Mariage',
    place: { fr: 'Paris · France', en: 'Paris · France' },
    line: {
      fr: 'Ma marque de mariages à Paris pour couples brésiliens. Un motif entre balcons haussmanniens et feuillages tropicaux.',
      en: 'My wedding brand in Paris for Brazilian couples. A pattern between Haussmann balconies and tropical leaves.',
    },
    context: {
      fr: 'Maison Mariage est ma propre marque : une maison qui organise à Paris le mariage de couples brésiliens. Le motif mêle balcons haussmanniens et feuillages tropicaux.',
      en: 'Maison Mariage is my own brand: a house that plans Paris weddings for Brazilian couples. The pattern weaves Haussmann balconies into tropical leaves.',
    },
    role: {
      fr: 'Fondateur et designer : du nom au site.',
      en: 'Founder and designer: from the name to the site.',
    },
    deliverables: {
      fr: [
        'Nom, positionnement et ton de la marque',
        'Monogramme, écusson, sceau et motif',
        'Papeterie, coffret de bienvenue et signalétique',
        'Site en portugais et en anglais, avec simulateur de budget',
      ],
      en: [
        'Name, positioning and tone of voice',
        'Monogram, crest, seal and pattern',
        'Stationery, welcome box and signage',
        'Site in Portuguese and English, with a budget simulator',
      ],
    },
    cover: mmCover,
    coverAlt: {
      fr: 'Motif vert et or : balcons haussmanniens, tour Eiffel et feuillages tropicaux.',
      en: 'Green and gold pattern: Haussmann balconies, the Eiffel Tower and tropical leaves.',
    },
    pitch: { kick: { fr: 'Identité · ma marque', en: 'Identity · my own brand' }, text: { fr: 'Les balcons de Paris et *les feuillages du Brésil*, dans un seul motif.', en: 'Paris balconies and *Brazilian leaves*, in a single pattern.' }, hl: ['#D9BC7A', '#F3EBD8'] },
    world: { bg: '#243B1F', ink: '#F3EBD8', accent: '#B89A5E' },
    description: {
      fr: 'Nom, monogramme, motif, papeterie et site PT/EN pour Maison Mariage, mariages à Paris pour couples brésiliens.',
      en: 'Name, monogram, pattern, stationery and PT/EN site for Maison Mariage, Paris weddings for Brazilian couples.',
    },
  },
  {
    slug: 'ginga',
    name: 'Ginga',
    place: { fr: 'Europe · Brésil', en: 'Europe · Brazil' },
    line: {
      fr: 'Mon app de rencontre pour les Brésiliens d’Europe. Trois profils par jour, une semaine pour fixer un rendez-vous.',
      en: 'My dating app for Brazilians in Europe. Three profiles a day, one week to set a date.',
    },
    context: {
      fr: 'Ginga est une app de rencontre que je conçois pour les Brésiliens d’Europe. Trois profils par jour, puis une semaine pour fixer un rendez-vous. C’est un prototype : l’app n’est pas encore lancée.',
      en: 'Ginga is a dating app I’m designing for Brazilians in Europe. Three profiles a day, then one week to set a date. It’s a prototype: the app hasn’t launched yet.',
    },
    role: {
      fr: 'Fondateur et designer produit.',
      en: 'Founder and product designer.',
    },
    deliverables: {
      fr: [
        'Nom, logo et univers de couleurs',
        'Règles du produit : pas de swipe infini, profils vérifiés',
        'Prototype cliquable : inscription, cartes, messages, profil',
      ],
      en: [
        'Name, logo and colour world',
        'Product rules: no endless swiping, verified profiles',
        'Clickable prototype: sign-up, cards, messages, profile',
      ],
    },
    cover: giCover,
    coverAlt: {
      fr: 'Écran de l’app Ginga : les profils du jour.',
      en: 'Ginga app screen: today’s profiles.',
    },
    pitch: { kick: { fr: 'App · prototype', en: 'App · prototype' }, text: { fr: 'Trois profils par jour. *Une semaine* pour se voir en vrai.', en: 'Three profiles a day. *One week* to meet for real.' }, hl: ['#F2628B', '#FFB86B'] },
    world: { bg: '#1C1F5E', ink: '#F7F1EA', accent: '#F2628B' },
    description: {
      fr: 'Nom, logo, règles du produit et prototype de Ginga, app de rencontre pour les Brésiliens d’Europe.',
      en: 'Name, logo, product rules and prototype for Ginga, a dating app for Brazilians in Europe.',
    },
  },
  {
    slug: 'cleuber-carlos',
    name: 'Cleuber Carlos',
    place: { fr: 'Goiânia · Brésil', en: 'Goiânia · Brazil' },
    line: {
      fr: 'Le blog politique d’un journaliste de Goiás, repensé comme un vrai portail d’actualités.',
      en: 'A Goiás journalist’s political blog, rebuilt as a proper news portal.',
    },
    context: {
      fr: 'Cleuber Carlos est journaliste à Goiás, au Brésil. J’ai repensé son blog politique comme un vrai portail d’actualités.',
      en: 'Cleuber Carlos is a journalist in Goiás, Brazil. I rebuilt his political blog as a proper news portal.',
    },
    role: {
      fr: 'Identité, illustrations et site.',
      en: 'Identity, illustrations and site.',
    },
    deliverables: {
      fr: [
        'Logo typographique',
        'Palette blanc et bleu, le rouge gardé pour l’urgence',
        'Illustrations de Goiás pour les articles sans photo',
        'Portail avec recherche, classement de la semaine et chronologies',
        'Espace privé pour gérer les articles',
      ],
      en: [
        'Wordmark',
        'White and blue palette, red kept for breaking news',
        'Illustrations of Goiás for stories without a photo',
        'Portal with search, weekly top ten and timelines',
        'Private area to manage articles',
      ],
    },
    url: 'https://cleuber-carlos.netlify.app',
    cover: clCover,
    coverAlt: {
      fr: 'Capture de la une du portail : un article sur le recours de Jerônymo Siqueira au TJGO.',
      en: 'Capture of the portal’s front page: a story on Jerônymo Siqueira’s appeal at the TJGO.',
    },
    world: { bg: '#0B1B3F', ink: '#EEF3FA', accent: '#3B82F6' },
    description: {
      fr: 'Logo, palette, illustrations et portail d’actualités pour Cleuber Carlos, journaliste à Goiás.',
      en: 'Wordmark, palette, illustrations and news portal for Cleuber Carlos, a journalist in Goiás.',
    },
  },
  {
    slug: 'cse-abbaye',
    name: 'CSE de l’Abbaye',
    place: { fr: 'Cernay-la-Ville · France', en: 'Cernay-la-Ville · France' },
    line: {
      fr: 'Le site du comité des salariés, et son journal, faits dans mon mandat d’élu.',
      en: 'The staff council’s website, and its newspaper, made during my elected term.',
    },
    context: {
      fr: 'Élu au comité des salariés de l’Abbaye des Vaux de Cernay, je m’occupe aussi de sa communication, dans le cadre de mon mandat. J’ai créé son site, où les salariés font leurs demandes de prise en charge et suivent le budget et les réunions, puis son journal, La Gazette.',
      en: 'As an elected member of the staff council at the Abbaye des Vaux de Cernay, I also run its communication, as part of my mandate. I created its website, where staff send reimbursement requests and follow the budget and meetings, then its newspaper, La Gazette.',
    },
    role: {
      fr: 'Élu, maquettiste et développeur du site.',
      en: 'Elected member, layout designer and site developer.',
    },
    deliverables: {
      fr: [
        'Site en français et en anglais, lisible d’abord sur téléphone',
        'Demande de prise en charge envoyée au trésorier par WhatsApp',
        'Pages budget, avantages, sigles, infos pratiques et recherche',
        'La Gazette, journal des salariés : maquette et deux numéros',
        'Affiches avec QR code, groupe WhatsApp et présentations',
      ],
      en: [
        'Site in French and English, read on a phone first',
        'Reimbursement request sent to the treasurer on WhatsApp',
        'Budget, benefits, acronyms, practical info and search pages',
        'La Gazette, the staff newspaper: layout and two issues',
        'QR code posters, WhatsApp group and presentations',
      ],
    },
    url: 'https://hotelabbayecse.netlify.app',
    cover: cseCover,
    coverAlt: {
      fr: 'L’Abbaye des Vaux de Cernay au bord de l’étang, en été.',
      en: 'The Abbaye des Vaux de Cernay by the pond, in summer.',
    },
    pitch: { kick: { fr: 'Site web + journal', en: 'Website + newsletter' }, text: { fr: 'Tout le CSE, *dans la poche* de chaque salarié.', en: 'The whole staff council, *in every employee’s pocket*.' }, hl: ['#1F6B45', '#B08D3C'] },
    world: { bg: '#F7F2E8', ink: '#143625', accent: '#606D5F' },
    description: {
      fr: 'La Gazette et le site FR/EN du CSE de l’Abbaye des Vaux de Cernay, sur une toile de Jouy.',
      en: 'La Gazette and the FR/EN website of the Abbaye des Vaux de Cernay staff council, on a toile de Jouy.',
    },
  },
  {
    slug: 'nous',
    name: 'Nous',
    place: { fr: 'Paris · France', en: 'Paris · France' },
    line: {
      fr: 'Une app de couple que j’ai conçue et codée : missions, budget partagé et agenda.',
      en: 'A couples app I designed and built: missions, shared budget and agenda.',
    },
    context: {
      fr: 'Nous est une app pour deux. Chacun envoie des missions à l’autre, on épargne ensemble pour un projet, on note les sorties à venir. Je l’ai conçue, dessinée et codée : c’est une web app qui s’installe sur l’écran d’accueil du téléphone et envoie des notifications.',
      en: 'Nous is an app for two. Each person sends the other missions, you save together for a project, you keep track of upcoming plans. I designed and built it: a web app that installs on the phone’s home screen and sends notifications.',
    },
    role: {
      fr: 'Concepteur, designer et développeur.',
      en: 'Concept, design and development.',
    },
    deliverables: {
      fr: [
        'Nom, icône et mot-symbole',
        'Interface sombre, pensée comme une app native',
        'Missions et défis de la semaine, avec points et niveaux',
        'Budget partagé et projets d’épargne',
        'Agenda, rappels et notifications',
      ],
      en: [
        'Name, icon and wordmark',
        'Dark interface, designed like a native app',
        'Weekly missions and challenges, with points and levels',
        'Shared budget and savings goals',
        'Agenda, reminders and notifications',
      ],
    },
    cover: nousCover,
    coverAlt: {
      fr: 'Écran d’accueil de l’app Nous : « Aujourd’hui », compteur de jours et statut du moment.',
      en: 'Nous app home screen: “Aujourd’hui”, day counter and current mood.',
    },
    pitch: { kick: { fr: 'App · conçue et codée par moi', en: 'App · designed and built by me' }, text: { fr: 'Une app pour deux, *pensée, dessinée et codée* de A à Z.', en: 'An app for two, *designed, drawn and coded* end to end.' }, hl: ['#FF375F', '#BF5AF2', '#0A84FF'] },
    world: { bg: '#000000', ink: '#F5F5F7', accent: '#BF5AF2' },
    description: {
      fr: 'Nous, app de couple conçue et codée par Cleyton Silva : missions, budget partagé, agenda.',
      en: 'Nous, a couples app designed and built by Cleyton Silva: missions, shared budget, agenda.',
    },
  },
];

/** Shown in this order. Cleuber Carlos stays in the data but is no longer shown. */
const ORDER = ['cse-abbaye', 'ginga', 'nous', 'concept-chassis', 'maison-mariage'];
export const projects: Project[] = ORDER.map((s) => all.find((p) => p.slug === s)!);

export const bySlug = (slug: string) => all.find((p) => p.slug === slug)!;
export const nextOf = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};
