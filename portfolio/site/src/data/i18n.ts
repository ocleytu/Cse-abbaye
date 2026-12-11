export type Lang = 'fr' | 'en';
export const langs: Lang[] = ['fr', 'en'];

/** Base path of the case studies for each language. */
export const workBase = { fr: '/fr/projets/', en: '/en/work/' } as const;
export const homePath = (l: Lang) => `/${l}/`;
export const projectPath = (l: Lang, slug: string) => `${workBase[l]}${slug}/`;

export const EMAIL = 'cleytonpaim@gmail.com';
export const INSTAGRAM = 'ocleytu';

export const ui = {
  fr: {
    skip: 'Aller au contenu',
    nav: { work: 'Projets', about: 'Profil', contact: 'Contact' },
    langName: 'English',
    switchTo: 'Read in English',
    home: {
      title: 'Cleyton Silva — designer et vidéaste près de Paris',
      description:
        'Identité visuelle, site web, vidéo et supports imprimés pour petites entreprises et marques. Designer et vidéaste brésilien installé près de Paris.',
      coverRole: 'Designer et vidéaste',
      coverPlace: 'Brésil — Paris',
      scrollHint: 'Faites défiler pour ouvrir',
      idTitle: 'Page d’identité',
      idFields: [
        ['Nom', 'Silva'],
        ['Prénom', 'Cleyton'],
        ['Né à', 'Goiânia, Brésil'],
        ['Réside', 'Près de Paris'],
        ['Métier', 'Designer et vidéaste'],
        ['Langues', 'Portugais, français, anglais'],
      ],
      intro:
        'Designer freelance près de Paris. Je fais l’identité, le site, les vidéos et les supports imprimés de petites entreprises et de marques, du premier croquis à la mise en ligne.',
      cta: 'Parler de votre projet',
      workTitle: 'Cinq visas',
      workIntro: 'Cinq projets, cinq endroits. Chacun a ses couleurs.',
      see: 'Voir le projet',
      servicesTitle: 'Ce que je fais pour vous',
      services: [
        ['Identité visuelle', 'Logo vectoriel, couleurs, typographies, motif, et une charte claire pour que tout reste cohérent après moi.'],
        ['Site web', 'Pensé d’abord pour le téléphone, en une ou plusieurs langues, avec demande de devis, simulateur ou configurateur.'],
        ['Vidéo et réseaux sociaux', 'Montage de Reels, modèles de posts à votre image, campagnes Meta et Google Ads.'],
        ['Supports imprimés', 'Catalogue, cartes, papeterie, affiches, journal interne, présentations.'],
      ],
      stepsTitle: 'Comment on travaille',
      steps: [
        ['On en parle', 'Votre activité, vos clients, ce que vous avez déjà et ce qui vous manque.'],
        ['Vous voyez un prototype', 'Vous le testez sur votre téléphone et on corrige avant d’aller plus loin.'],
        ['On met en ligne', 'Vous recevez le site publié et les fichiers sources de votre marque.'],
      ],
      aboutTitle: 'Parcours',
      about:
        'Né à Goiânia, j’ai commencé par le design et la vidéo au Brésil, puis j’ai cogéré une société de production entre Paris et la Belgique. L’hôtellerie de luxe m’a appris le soin du détail et le sens du service.',
      timeline: [
        ['Depuis 2024', 'Hôtellerie de luxe', 'Abbaye des Vaux de Cernay : équipe du spa, puis élu et trésorier du CSE en 2026.'],
        ['2023 – 2024', 'Olha o Clic', 'Paris et Belgique. Cogérant : marketing et production vidéo.'],
        ['2022 – 2023', 'RMT Marketing Esportivo', 'Brésil. Designer, vidéaste et marketing digital.'],
      ],
      tools: 'Outils : Photoshop, montage vidéo, Meta Ads, Google Ads, et l’IA (Claude, ChatGPT) pour prototyper vite.',
      contactTitle: 'Un projet en tête ?',
      contactText: 'Dites-moi ce que vous faites, ce qu’il vous faut et pour quand. En français, en portugais ou en anglais.',
      tagFrom: 'De',
      tagTo: 'À',
      tagToValue: 'Votre projet',
      copy: 'Copier l’adresse',
      copied: 'Adresse copiée',
    },
    case: {
      context: 'Contexte',
      role: 'Mon rôle',
      deliverables: 'Livrables',
      palette: 'Palette',
      type: 'Typographie',
      visit: 'Ouvrir le site',
      next: 'Projet suivant',
      back: 'Tous les projets',
      ai: 'Certaines images d’ambiance et mises en situation ont été générées par IA.',
    },
    footer: 'Certaines images d’ambiance et mises en situation ont été générées par IA.',
  },
  en: {
    skip: 'Skip to content',
    nav: { work: 'Work', about: 'About', contact: 'Contact' },
    langName: 'Français',
    switchTo: 'Lire en français',
    home: {
      title: 'Cleyton Silva — designer and video maker near Paris',
      description:
        'Visual identity, websites, video and print for small businesses and brands. Brazilian designer and video maker based near Paris.',
      coverRole: 'Designer and video maker',
      coverPlace: 'Brazil — Paris',
      scrollHint: 'Scroll to open',
      idTitle: 'Identity page',
      idFields: [
        ['Surname', 'Silva'],
        ['Given name', 'Cleyton'],
        ['Born in', 'Goiânia, Brazil'],
        ['Lives', 'Near Paris'],
        ['Work', 'Designer and video maker'],
        ['Languages', 'Portuguese, French, English'],
      ],
      intro:
        'Freelance designer near Paris. I make the identity, website, videos and print of small businesses and brands, from first sketch to launch.',
      cta: 'Talk about your project',
      workTitle: 'Five visas',
      workIntro: 'Five projects, five places. Each one has its own colours.',
      see: 'See the project',
      servicesTitle: 'What I can do for you',
      services: [
        ['Visual identity', 'Vector logo, colours, typefaces, pattern, and clear guidelines so everything stays consistent after I leave.'],
        ['Website', 'Designed for phones first, in one or more languages, with quote requests, a simulator or a configurator.'],
        ['Video and social media', 'Reel editing, post templates in your style, Meta and Google Ads campaigns.'],
        ['Print', 'Catalogues, business cards, stationery, posters, staff newspapers, slide decks.'],
      ],
      stepsTitle: 'How we work',
      steps: [
        ['We talk', 'Your business, your customers, what you already have and what’s missing.'],
        ['You see a prototype', 'You try it on your phone and we adjust before going further.'],
        ['We launch', 'You get the live site and your brand’s source files.'],
      ],
      aboutTitle: 'Background',
      about:
        'Born in Goiânia, I started in design and video in Brazil, then co-ran a production company between Paris and Belgium. Luxury hospitality taught me attention to detail and a sense of service.',
      timeline: [
        ['Since 2024', 'Luxury hospitality', 'Abbaye des Vaux de Cernay: spa team, then elected treasurer of the staff council in 2026.'],
        ['2023 – 2024', 'Olha o Clic', 'Paris and Belgium. Co-manager: marketing and video production.'],
        ['2022 – 2023', 'RMT Marketing Esportivo', 'Brazil. Designer, video maker and digital marketing.'],
      ],
      tools: 'Tools: Photoshop, video editing, Meta Ads, Google Ads, and AI (Claude, ChatGPT) to prototype fast.',
      contactTitle: 'Got a project in mind?',
      contactText: 'Tell me what you do, what you need and by when. In French, Portuguese or English.',
      tagFrom: 'From',
      tagTo: 'To',
      tagToValue: 'Your project',
      copy: 'Copy address',
      copied: 'Address copied',
    },
    case: {
      context: 'Context',
      role: 'My role',
      deliverables: 'Deliverables',
      palette: 'Palette',
      type: 'Typeface',
      visit: 'Open the site',
      next: 'Next project',
      back: 'All projects',
      ai: 'Some mood images and mock-ups were generated with AI.',
    },
    footer: 'Some mood images and mock-ups were generated with AI.',
  },
} as const;
