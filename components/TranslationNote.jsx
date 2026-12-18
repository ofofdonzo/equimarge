import Fill from '@/components/Fill';
import { DEFAULT_LANG, pathFor } from '@/lib/i18n.mjs';
import { textsFor } from '@/lib/texts/index.mjs';

// En tête des pages légales traduites : la version française fait foi
export default function TranslationNote({ page, lang }) {
  const t = textsFor(lang).legal;
  return (
    <p className="note">
      <Fill text={t.translated} french={<a href={pathFor(page, DEFAULT_LANG)} hrefLang={DEFAULT_LANG}>{t.french}</a>} />
    </p>
  );
}
