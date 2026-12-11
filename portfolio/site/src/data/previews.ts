/**
 * Store-style preview panels for the apps and sites, in the manner of an app store
 * gallery: one idea per panel, a big headline, the real screen, a quote from the UI.
 * Every line describes something the product really does; quotes are copied from its screens.
 */
import type { ImageMetadata } from 'astro';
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
};
