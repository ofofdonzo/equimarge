import { LANGS, PAGES, SPACE, UNLISTED, languagesOf, pathFor } from '@/lib/i18n.mjs';
import { siteUrl } from '@/lib/site';

// Sert /sitemap.xml : la liste des pages publiques à proposer aux moteurs de recherche, dans chaque langue.
// Chaque adresse indique ses équivalents dans les autres langues.
export default function sitemap() {
  const base = siteUrl();
  const absolute = (paths) => Object.fromEntries(Object.entries(paths).map(([lang, path]) => [lang, base + path]));
  return Object.keys(PAGES)
    .filter((page) => !UNLISTED.includes(page) && !SPACE.includes(page))
    .flatMap((page) => LANGS.map(({ code }) => ({ url: base + pathFor(page, code), alternates: { languages: absolute(languagesOf(page)) } })));
}
