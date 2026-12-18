'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { pathFor } from '@/lib/i18n.mjs';

// Pages du menu, dans l'ordre (adresses : lib/i18n.mjs ; textes : « nav » dans lib/texts)
const PAGES = ['home', 'offers', 'assessment', 'guides', 'contact'];

// Navigation de l'en-tête. Grands écrans : liens en ligne, soulignés au survol.
// Téléphones : un bouton « Menu » déroule les liens sous l'en-tête.
// `children` reçoit les boutons de connexion (AuthNav), toujours visibles.
export default function SiteNav({ lang, t, children }) {
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState(null);
  // Le menu se referme de lui-même au changement de page : il n'est ouvert que pour la page où il l'a été
  const open = openAt === pathname;
  const close = () => setOpenAt(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpenAt(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // L'en-tête se resserre dès que la page a défilé
  useEffect(() => {
    const onScroll = () => document.documentElement.toggleAttribute('data-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className="nav-actions">
        {children}
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="menu-principal"
          onClick={() => setOpenAt(open ? null : pathname)}
        >
          <span className="nav-toggle-bars" aria-hidden="true"><i /><i /></span>
          {open ? t.close : t.menu}
        </button>
      </div>
      <nav id="menu-principal" className={'nav' + (open ? ' open' : '')} aria-label={t.label}>
        <div className="nav-inner">
          {PAGES.map((page, i) => {
            const href = pathFor(page, lang);
            return (
              <Link
                key={page}
                href={href}
                className="nav-link"
                style={{ '--i': i }}
                aria-current={pathname === href || (page !== 'home' && pathname.startsWith(href + '/')) ? 'page' : undefined}
                onClick={close}
              >
                {t[page]}
              </Link>
            );
          })}
          <LanguageSwitcher lang={lang} label={t.language} />
        </div>
      </nav>
    </>
  );
}
