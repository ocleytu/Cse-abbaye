// Fonts to preload so the first title paints in its own typeface (helps LCP).
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import cormorant from '@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2?url';
import unbounded from '@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2?url';
import newsreader from '@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2?url';

export const baseFont = inter;
export const caseFont: Record<string, string> = {
  'maison-mariage': cormorant,
  ginga: unbounded,
  'cse-abbaye': newsreader,
};
