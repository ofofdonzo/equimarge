import Link from 'next/link';
import { Libre_Franklin, Source_Serif_4 } from 'next/font/google';
import '@/app/globals.css';
import AuthNav from '@/components/AuthNav';
import Fill from '@/components/Fill';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import SiteNav from '@/components/SiteNav';
import ThemeToggle from '@/components/ThemeToggle';
import { LogoMark } from '@/components/icons';
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_TEL } from '@/lib/contact';
import { LANGS, langInfo, pathFor } from '@/lib/i18n.mjs';
import { siteUrl } from '@/lib/site';
import { prestationsFor, textsFor } from '@/lib/texts/index.mjs';

// Mise en page commune du site, dans une langue. Chaque langue a son propre fichier layout.jsx
// (app/(fr), app/en, app/es) : c'est ce qui permet d'annoncer la bonne langue dans <html lang>
// en gardant des pages statiques.

// Polices téléchargées au build et servies par le site lui-même : aucune requête vers Google
// et donc aucune adresse IP de visiteur transmise.
const franklin = Libre_Franklin({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-franklin' });
const serif = Source_Serif_4({ subsets: ['latin'], weight: ['600', '700'], display: 'swap', variable: '--font-serif' });

export function siteMetadata(lang) {
  const { title, description } = textsFor(lang).site;
  return {
    metadataBase: new URL(siteUrl()),
    title,
    description,
    applicationName: 'Equimarge',
    // Aperçu affiché quand le lien est partagé (LinkedIn, WhatsApp, e-mail…) ; l'image est opengraph-image.png,
    // dans le dossier de chaque langue
    openGraph: {
      type: 'website',
      locale: langInfo(lang).locale,
      alternateLocale: LANGS.filter((l) => l.code !== lang).map((l) => l.locale),
      siteName: 'Equimarge',
      title,
      description,
    },
    twitter: { card: 'summary_large_image', title, description },
    // Code de vérification Google Search Console (méthode « Balise HTML »), à mettre dans Netlify > Environment variables
    verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  };
}

export const siteViewport = {
  themeColor: '#D5DFE8',
};

const THEME_SCRIPT = "try{if(localStorage.getItem('theme')==='nuit')document.documentElement.dataset.theme='nuit'}catch(e){}";

export default function SiteLayout({ lang, children }) {
  const t = textsFor(lang);
  const to = (page) => pathFor(page, lang);
  return (
    <html lang={lang} className={`${franklin.variable} ${serif.variable}`} suppressHydrationWarning>
      <body>
        {/* Applique le thème nuit choisi par le visiteur avant l'affichage du contenu, pour éviter un éclair clair.
            Placé dans <body> : l'hébergeur ajoute ses propres balises dans <head>, ce qui y fausse la reprise par React. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <header className="site-header">
          <div className="wrap header-inner">
            <Link href={to('home')} className="brand">
              <LogoMark />
              <span className="brand-name">Equimarge</span>
            </Link>
            <SiteNav lang={lang} t={t.nav}>
              {/* Grands écrans : l'action principale reste visible dans l'en-tête */}
              <Link href={to('contact')} className="btn sm header-cta">{t.site.quote}</Link>
              <AuthNav lang={lang} t={t.auth} />
            </SiteNav>
          </div>
        </header>

        <main className="wrap">{children}</main>

        <footer className="site-footer">
          <div className="wrap footer-grid">
            <div className="footer-about">
              <Link href={to('home')} className="brand">
                <LogoMark size={28} />
                <span>Equimarge</span>
              </Link>
              <p>{t.footer.about}</p>
              <p className="footer-legal"><Fill text={t.footer.status} address={t.site.address} /></p>
            </div>
            <nav className="footer-col" aria-label={t.footer.offers}>
              <h2>{t.footer.offers}</h2>
              {prestationsFor(lang).map((o) => <Link key={o.key} href={`${to('offers')}#${o.key}`}>{o.name}</Link>)}
            </nav>
            <nav className="footer-col" aria-label={t.footer.resources}>
              <h2>{t.footer.resources}</h2>
              <Link href={to('assessment')}>{t.nav.assessment}</Link>
              <Link href={to('guides')}>{t.nav.guides}</Link>
              <Link href={`${to('home')}#a-propos`}>{t.footer.who}</Link>
              <Link href={to('support')}>{t.footer.support}</Link>
            </nav>
            <div className="footer-col">
              <h2>{t.footer.contact}</h2>
              <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
              <a href={CONTACT_TEL}>{t.site.phone}</a>
              <Link href={to('contact')}>{t.site.quote}</Link>
            </div>
          </div>
          <div className="wrap">
            <div className="footer-bottom">
              {/* Bouton à gauche : le coin bas droit de l'écran est occupé par le badge de l'hébergeur */}
              <ThemeToggle t={t.theme} />
              <LanguageSwitcher lang={lang} label={t.nav.language} full />
              <span>© {new Date().getFullYear()} Equimarge</span>
              <nav className="footer-links" aria-label={t.footer.legal}>
                <Link href={to('legalNotice')}>{t.footer.legalNotice}</Link>
                <Link href={to('terms')}>{t.footer.terms}</Link>
                <Link href={to('privacy')}>{t.footer.privacy}</Link>
              </nav>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
