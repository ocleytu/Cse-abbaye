export type Lang = 'fr' | 'en';
export const langs: Lang[] = ['fr', 'en'];

/** Base path of the case studies for each language. */
export const workBase = { fr: '/fr/projets/', en: '/en/work/' } as const;
export const homePath = (l: Lang) => `/${l}/`;
export const projectPath = (l: Lang, slug: string) => `${workBase[l]}${slug}/`;

export const EMAIL = 'cleytonpaim@gmail.com';
export const INSTAGRAM = 'ocleytu';

/** Turns *words* into highlighted spans (escaped HTML). */
export const hl = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
   .replace(/\*(.+?)\*/g, '<span class="hl">$1</span>');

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
      idTitle: 'Passeport · Portfolio',
      idFields: [
        ['Sobrenome', 'Nom', 'SILVA'],
        ['Nome', 'Prénom', 'CLEYTON'],
        ['Nacionalidade', 'Nationalité', 'BRASILEIRA'],
        ['Naturalidade', 'Lieu de naissance', 'GOIÂNIA · BRÉSIL'],
        ['Residência', 'Domicile', 'PRÈS DE PARIS'],
        ['Profissão', 'Métier', 'DESIGNER ET VIDÉASTE'],
        ['Idiomas', 'Langues', 'PT · FR · EN'],
      ],
      intro:
        'Designer freelance près de Paris. Logo, site, vidéo et imprimé : une seule personne, du premier croquis à la mise en ligne.',
      cta: 'Parler de votre projet',
      ctaWork: 'Voir les projets',
      heroKick: 'Designer et vidéaste freelance · Paris',
      heroTitle: 'Logo, site, vidéo, imprimé. *Une seule personne.* *Une seule image.*',
      heroSub: 'Pour petites entreprises et marques. Vous testez tout avant de valider.',
      workTitle: 'Cinq projets. *Cinq univers.*',
      workIntro: 'Faites défiler : tout est là.',
      see: 'Voir le projet',
      servicesTitle: 'Tout ce qu’il faut pour *être remarqué*.',
      services: [
        ['Identité visuelle', 'On vous reconnaît au premier regard.', 'Logo, couleurs, typographies, charte.'],
        ['Site web', 'Vos clients vous trouvent, comprennent et vous écrivent.', 'Mobile d’abord, multilingue, avec devis ou simulateur.'],
        ['Vidéo et réseaux', 'Des vidéos montées pour être regardées jusqu’au bout.', 'Reels, modèles de posts, Meta et Google Ads.'],
        ['Imprimé', 'Des supports qu’on a envie de garder.', 'Catalogue, cartes, affiches, journal.'],
      ],
      stepsTitle: 'Trois étapes. *Aucune surprise.*',
      steps: [
        ['On en parle', 'Votre activité et ce qui vous manque.'],
        ['Vous testez un prototype', 'Sur votre téléphone, et on ajuste.'],
        ['On met en ligne', 'Le site publié et vos fichiers sources.'],
      ],
      aboutTitle: 'Parcours',
      about:
        'Né à Goiânia. Design et vidéo au Brésil, production entre Paris et la Belgique, puis l’hôtellerie de luxe : le sens du détail.',
      timeline: [
        ['Depuis 2024', 'Hôtellerie de luxe', 'Abbaye des Vaux de Cernay. Élu et trésorier du CSE en 2026.'],
        ['2023 – 2024', 'Olha o Clic', 'Cogérant : marketing et vidéo.'],
        ['2022 – 2023', 'RMT Marketing Esportivo', 'Designer et vidéaste.'],
      ],
      tools: 'Outils : Photoshop, montage vidéo, Meta Ads, Google Ads, et l’IA (Claude, ChatGPT) pour prototyper vite.',
      contactTitle: 'On lance *le vôtre* ?',
      contactText: 'Deux lignes suffisent. En français, portugais ou anglais.',
      tagFrom: 'De',
      tagTo: 'À',
      tagToValue: 'Votre projet',
      copy: 'Copier l’adresse',
      copied: 'Adresse copiée',
      ctKick: 'Contact',
      pass: { title: 'Carte d’embarquement', pax: 'Passager', paxV: 'Cleyton Silva', from: 'Départ', fromV: 'Près de Paris', to: 'Destination', toV: 'Votre projet', lang: 'Langues', board: 'Embarquement', boardV: 'Dès votre message', write: 'Écrire un e-mail' },
      ctChips: ['Logo', 'Site', 'Vidéo', 'Imprimé'],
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
      idTitle: 'Passport · Portfolio',
      idFields: [
        ['Sobrenome', 'Surname', 'SILVA'],
        ['Nome', 'Given name', 'CLEYTON'],
        ['Nacionalidade', 'Nationality', 'BRAZILIAN'],
        ['Naturalidade', 'Place of birth', 'GOIÂNIA · BRAZIL'],
        ['Residência', 'Residence', 'NEAR PARIS'],
        ['Profissão', 'Work', 'DESIGNER AND VIDEO MAKER'],
        ['Idiomas', 'Languages', 'PT · FR · EN'],
      ],
      intro:
        'Freelance designer near Paris. Logo, website, video and print: one person, from first sketch to launch.',
      cta: 'Talk about your project',
      ctaWork: 'See the work',
      heroKick: 'Freelance designer and video maker · Paris',
      heroTitle: 'Logo, website, video, print. *One person.* *One look.*',
      heroSub: 'For small businesses and brands. You try everything before you sign off.',
      workTitle: 'Five projects. *Five worlds.*',
      workIntro: 'Keep scrolling: it’s all here.',
      see: 'See the project',
      servicesTitle: 'Everything you need to *get noticed*.',
      services: [
        ['Visual identity', 'People know it’s you at first glance.', 'Logo, colours, typefaces, guidelines.'],
        ['Website', 'Customers find you, get it, and get in touch.', 'Phone first, multilingual, with quotes or a simulator.'],
        ['Video and social', 'Videos cut to be watched to the end.', 'Reels, post templates, Meta and Google Ads.'],
        ['Print', 'Pieces people want to keep.', 'Catalogues, cards, posters, newsletters.'],
      ],
      stepsTitle: 'Three steps. *No surprises.*',
      steps: [
        ['We talk', 'Your business and what’s missing.'],
        ['You try a prototype', 'On your phone, and we adjust.'],
        ['We launch', 'The live site and your source files.'],
      ],
      aboutTitle: 'Background',
      about:
        'Born in Goiânia. Design and video in Brazil, production between Paris and Belgium, then luxury hospitality: an eye for detail.',
      timeline: [
        ['Since 2024', 'Luxury hospitality', 'Abbaye des Vaux de Cernay. Elected staff council treasurer in 2026.'],
        ['2023 – 2024', 'Olha o Clic', 'Co-manager: marketing and video.'],
        ['2022 – 2023', 'RMT Marketing Esportivo', 'Designer and video maker.'],
      ],
      tools: 'Tools: Photoshop, video editing, Meta Ads, Google Ads, and AI (Claude, ChatGPT) to prototype fast.',
      contactTitle: 'Shall we launch *yours*?',
      contactText: 'Two lines are enough. In French, Portuguese or English.',
      tagFrom: 'From',
      tagTo: 'To',
      tagToValue: 'Your project',
      copy: 'Copy address',
      copied: 'Address copied',
      ctKick: 'Contact',
      pass: { title: 'Boarding pass', pax: 'Passenger', paxV: 'Cleyton Silva', from: 'From', fromV: 'Near Paris', to: 'Destination', toV: 'Your project', lang: 'Languages', board: 'Boarding', boardV: 'As soon as you write', write: 'Write an email' },
      ctChips: ['Logo', 'Website', 'Video', 'Print'],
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
