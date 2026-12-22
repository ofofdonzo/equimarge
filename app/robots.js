import { PAGES } from '@/lib/i18n.mjs';
import { siteUrl } from '@/lib/site';

// Sert /robots.txt : les moteurs de recherche peuvent tout lire sauf les espaces privés.
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: [...Object.values(PAGES.space), '/admin', '/auth/'] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
