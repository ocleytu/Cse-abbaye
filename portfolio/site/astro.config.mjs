import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Placeholder domain until the Netlify site exists: set SITE_URL in Netlify to the real address.
const site = process.env.SITE_URL || 'https://cleyton-silva.netlify.app';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always', assets: 'assets' },
  image: { responsiveStyles: false },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'fr', locales: { fr: 'fr-FR', en: 'en-GB' } },
      filter: (p) => !p.endsWith(site + '/'),
    }),
  ],
});
