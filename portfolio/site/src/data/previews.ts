/**
 * Store-style preview panels for the apps and sites, in the manner of an app store
 * gallery: one idea per panel, a big headline, the real screen, a quote from the UI.
 * Every line describes something the product really does; quotes are copied from its screens.
 */
import type { ImageMetadata } from 'astro';
import gCartes from '../assets/ginga/g-cartes.webp';
import gProfil from '../assets/ginga/g-profil-jour.webp';
import gChat from '../assets/ginga/g-chat.webp';
import gRdv from '../assets/ginga/g-rdv.webp';
import gCriar from '../assets/ginga/g-criar.webp';
import gingaCouple from '../assets/previews/ginga-couple.png';
import gingaAmis from '../assets/previews/ginga-amis.png';
import nJour from '../assets/previews/nous-jour.png';
import nAgenda from '../assets/nous/agenda.webp';
import nBudget from '../assets/nous/budget.webp';
import nMissions from '../assets/nous/missions.webp';
import nLogin from '../assets/nous/login.webp';
import cHero from '../assets/cse/cse-hero.webp';
import cDemande from '../assets/cse/site-m-demande.webp';
import cRes from '../assets/cse/site-m-res.webp';
import cGazette from '../assets/cse/site-m-gazette.webp';
import cFull from '../assets/cse/site-m-full.webp';

type T = { fr: string; en: string };
export interface Photo { img: ImageMetadata; x: number; y: number; w: number; rot: number }
export interface Panel {
  bg: string; ink: string; acc?: string;
  title: T; sub?: T;
  tabs?: string[]; tab?: number;
  screen?: ImageMetadata; pos?: string;
  photos?: Photo[];
  bubble?: { t: string; k?: T; y?: number; x?: 'l' | 'r' };
  badge?: boolean; mark?: boolean;
}
export interface Preview { font: 'serif' | 'unb' | 'sans'; emph: 'italic' | 'mark' | 'grad'; wordmark: string; note?: T; alt: T; panels: Panel[] }

export const previews: Record<string, Preview> = {
  'cse-abbaye': {
    font: 'serif', emph: 'italic', wordmark: 'CSE de l’Abbaye',
    alt: { fr: 'Le site du CSE sur téléphone', en: 'The CSE site on a phone' },
    panels: [
      { bg: '#143625', ink: '#F7F2E8', acc: '#E3CF95', title: { fr: 'Le CSE, *dans la poche.*', en: 'The staff council, *in your pocket.*' },
        photos: [{ img: cHero, x: 7, y: 33, w: 86, rot: -3 }],
        bubble: { t: 'Vos demandes, la Gazette, le budget et la boîte à idées.', k: { fr: 'Sur la page d’accueil', en: 'On the home page' }, y: 30 }, mark: true },
      { bg: '#F3EBDB', ink: '#143625', acc: '#6B5A2E', title: { fr: 'Une demande *en deux minutes.*', en: 'A request *in two minutes.*' },
        screen: cDemande, pos: '50% 0%', bubble: { t: 'Demander une prise en charge', y: 12, x: 'l' } },
      { bg: '#DCE8D6', ink: '#143625', acc: '#2F6B3F', title: { fr: 'Le message part *par WhatsApp.*', en: 'The message goes *by WhatsApp.*' },
        screen: cRes, pos: '50% 0%', bubble: { t: 'Rien n’est enregistré sur ce site.', k: { fr: 'Sous le bouton d’envoi', en: 'Under the send button' }, y: 14, x: 'r' } },
      { bg: '#FCF9F6', ink: '#143625', acc: '#8A6D2E', title: { fr: 'Obtenu, demandé, *à l’étude.*', en: 'Won, asked, *under review.*' },
        sub: { fr: 'La Gazette, lisible sur téléphone.', en: 'The Gazette, readable on a phone.' }, screen: cGazette, pos: '50% 0%' },
      { bg: '#1C4220', ink: '#F7F2E8', acc: '#E3CF95', title: { fr: 'Les nouveautés *en tête.*', en: 'What’s new *comes first.*' },
        tabs: ['Gazette', 'Agenda', 'Budget'], tab: 0, screen: cFull, pos: '50% 0%' },
    ],
  },
  ginga: {
    font: 'unb', emph: 'mark', wordmark: 'ginga',
    note: { fr: 'Profils fictifs, photos générées par IA.', en: 'Fictional profiles, AI-generated photos.' },
    alt: { fr: 'L’app Ginga', en: 'The Ginga app' },
    panels: [
      { bg: '#2B124F', ink: '#FFFFFF', acc: '#FF3D7F', title: { fr: 'Moins de swipes. *Plus de rencontres.*', en: 'Fewer swipes. *More real dates.*' },
        photos: [{ img: gingaAmis, x: 5, y: 31, w: 80, rot: -6 }, { img: gingaCouple, x: 17, y: 57, w: 80, rot: 5 }],
        bubble: { t: 'Menos papo, mais encontro.', y: 20, x: 'r' }, mark: true },
      { bg: '#FFE4EE', ink: '#2B124F', acc: '#E8236F', title: { fr: '3 profils par jour, *pas un de plus.*', en: '3 profiles a day, *not one more.*' },
        tabs: ['Conversas', 'Cartas', 'Perfil'], tab: 1, screen: gCartes, pos: '50% 8%',
        bubble: { t: 'Novas cartas amanhã às 19h. Sem swipe infinito.', y: 10, x: 'l' } },
      { bg: '#EEE9FF', ink: '#2B124F', acc: '#6B3FD6', title: { fr: 'Tout le monde *est vérifié.*', en: 'Everyone *is verified.*' },
        sub: { fr: 'Selfie et pièce d’identité.', en: 'Selfie and ID.' }, screen: gProfil, pos: '50% 9%', badge: true },
      { bg: '#3A1D7A', ink: '#FFFFFF', acc: '#FF6FA3', title: { fr: 'Une semaine *pour se voir.*', en: 'One week *to meet.*' },
        screen: gChat, pos: '50% 2%', bubble: { t: 'Proposta de encontro · Sábado, 15h · Padaria brasileira no Marais', y: 12, x: 'r' } },
      { bg: '#FFF1E6', ink: '#2B124F', acc: '#E8236F', title: { fr: 'Le rendez-vous *a eu lieu ?*', en: 'Did the date *happen?*' },
        sub: { fr: 'Une réponse privée, pour garder la confiance juste.', en: 'A private answer that keeps trust fair.' }, screen: gRdv, pos: '50% 30%' },
      { bg: '#FFE0EC', ink: '#2B124F', acc: '#E8236F', title: { fr: 'Un profil *en 5 étapes.*', en: 'A profile *in 5 steps.*' },
        screen: gCriar, pos: '50% 0%' },
    ],
  },
  nous: {
    font: 'sans', emph: 'grad', wordmark: 'Nous.',
    note: { fr: 'Captures avec des données de démonstration.', en: 'Screens with demo data.' },
    alt: { fr: 'L’app Nous', en: 'The Nous app' },
    panels: [
      { bg: '#0B0B12', ink: '#FFFFFF', acc: '#B66BFF', title: { fr: 'Votre couple, *dans une app.*', en: 'Your relationship, *in one app.*' },
        photos: [{ img: nJour, x: 9, y: 31, w: 82, rot: -3 }],
        bubble: { t: 'Mensiversaire n° 18 · dans 3 jours', y: 16, x: 'r' }, mark: true },
      { bg: '#0F2150', ink: '#FFFFFF', acc: '#B66BFF', title: { fr: 'Les sorties, *à deux.*', en: 'Date nights, *together.*' },
        tabs: ['À venir', 'Idées de sorties', 'Passés'], tab: 0, screen: nAgenda, pos: '50% 4%',
        bubble: { t: 'Dîner au bord du canal · dans 3 jours', y: 12, x: 'l' } },
      { bg: '#0D2B2F', ink: '#FFFFFF', acc: '#B66BFF', title: { fr: 'Un projet, *une cagnotte.*', en: 'One plan, *one shared pot.*' },
        screen: nBudget, pos: '50% 4%', bubble: { t: 'Week-end à Lisbonne · 400 € sur 800 €', y: 12, x: 'r' } },
      { bg: '#2A1608', ink: '#FFFFFF', acc: '#B66BFF', title: { fr: 'Des défis *rien que pour vous.*', en: 'Challenges *just for you two.*' },
        tabs: ['Pour moi', 'Ensemble', 'Validées'], tab: 1, screen: nMissions, pos: '50% 4%',
        bubble: { t: 'Gin tonic signature · défi de la semaine', y: 12, x: 'l' } },
      { bg: '#15151D', ink: '#FFFFFF', acc: '#B66BFF', title: { fr: 'Une app *pour deux, seulement.*', en: 'An app *for two, only.*' },
        screen: nLogin, pos: '50% 30%' },
    ],
  },
};
