'use client';
import { usePathname } from 'next/navigation';
import { LANGS, isAdminPath, translatePath } from '@/lib/i18n.mjs';

// Choix de la langue : la même page dans les trois langues (sauf le poste de travail, en français seulement). En-tête : codes courts ; pied de page (`full`) : noms entiers.
// Des liens ordinaires : chaque langue a sa propre mise en page (attribut lang de la page), qui se recharge en entier.
export default function LanguageSwitcher({ lang, label, full = false }) {
  const pathname = usePathname();
  if (isAdminPath(pathname)) return null;
  return (
    <div className={'langs' + (full ? ' full' : '')} role="group" aria-label={label}>
      {LANGS.map(({ code, name }) => (
        <a
          key={code}
          href={translatePath(pathname, code)}
          hrefLang={code}
          lang={code}
          aria-label={name}
          aria-current={code === lang ? 'true' : undefined}
        >
          {full ? name : code.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
