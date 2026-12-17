import Link from 'next/link';
import { Libre_Franklin, Source_Serif_4 } from 'next/font/google';
import './globals.css';
import AuthNav from '@/components/AuthNav';
import SiteNav from '@/components/SiteNav';
import ThemeToggle from '@/components/ThemeToggle';
import { LogoMark } from '@/components/icons';
import { PRESTATIONS } from '@/components/offers';
import { ADDRESS, CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE, CONTACT_TEL } from '@/lib/contact';
import { siteUrl } from '@/lib/site';

// Polices téléchargées au build et servies par le site lui-même : aucune requête vers Google
// et donc aucune adresse IP de visiteur transmise.
const franklin = Libre_Franklin({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-franklin' });
const serif = Source_Serif_4({ subsets: ['latin'], weight: ['600', '700'], display: 'swap', variable: '--font-serif' });

const TITLE = 'Equimarge : mise en conformité RGPD et DPO externalisé pour les PME';
const DESCRIPTION =
  'Equimarge réalise la mise en conformité RGPD des PME et assure la fonction de DPO externalisé. Également : conformité IA (AI Act) et anti-blanchiment. Dossier suivi en ligne, devis sous 48 h ouvrées.';

export function generateMetadata() {
  return {
    metadataBase: new URL(siteUrl()),
    title: TITLE,
    description: DESCRIPTION,
    applicationName: 'Equimarge',
    // Aperçu affiché quand le lien est partagé (LinkedIn, WhatsApp, e-mail…) ; l'image est app/opengraph-image.png
    openGraph: { type: 'website', locale: 'fr_FR', siteName: 'Equimarge', title: TITLE, description: DESCRIPTION },
    twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
    // Code de vérification Google Search Console (méthode « Balise HTML »), à mettre dans Netlify > Environment variables
    verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  };
}

export const viewport = {
  themeColor: '#D5DFE8',
};

const THEME_SCRIPT = "try{if(localStorage.getItem('theme')==='nuit')document.documentElement.dataset.theme='nuit'}catch(e){}";

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${franklin.variable} ${serif.variable}`} suppressHydrationWarning>
      <body>
        {/* Applique le thème nuit choisi par le visiteur avant l'affichage du contenu, pour éviter un éclair clair.
            Placé dans <body> : l'hébergeur ajoute ses propres balises dans <head>, ce qui y fausse la reprise par React. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <header className="site-header">
          <div className="wrap header-inner">
            <Link href="/" className="brand">
              <LogoMark />
              <span className="brand-name">Equimarge</span>
            </Link>
            <SiteNav>
              {/* Grands écrans : l'action principale reste visible dans l'en-tête */}
              <Link href="/contact" className="btn sm header-cta">Demander un devis</Link>
              <AuthNav />
            </SiteNav>
          </div>
        </header>

        <main className="wrap">{children}</main>

        <footer className="site-footer">
          <div className="wrap footer-grid">
            <div className="footer-about">
              <Link href="/" className="brand">
                <LogoMark size={28} />
                <span>Equimarge</span>
              </Link>
              <p>Mise en conformité RGPD, DPO externalisé, AI Act et anti-blanchiment pour les PME.</p>
              <p className="footer-legal">SASU en cours d’immatriculation · Siège : {ADDRESS}</p>
            </div>
            <nav className="footer-col" aria-label="Offres">
              <h2>Offres</h2>
              {PRESTATIONS.map((o) => <Link key={o.key} href={`/offres#${o.key}`}>{o.name}</Link>)}
            </nav>
            <nav className="footer-col" aria-label="Ressources">
              <h2>Ressources</h2>
              <Link href="/auto-diagnostic">Auto-diagnostic gratuit</Link>
              <Link href="/guides">Guides</Link>
              <Link href="/#a-propos">Qui sommes-nous</Link>
              <Link href="/assistance">Assistance</Link>
            </nav>
            <div className="footer-col">
              <h2>Contact</h2>
              <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
              <a href={CONTACT_TEL}>{CONTACT_PHONE}</a>
              <Link href="/contact">Demander un devis</Link>
            </div>
          </div>
          <div className="wrap">
            <div className="footer-bottom">
              {/* Bouton à gauche : le coin bas droit de l'écran est occupé par le badge de l'hébergeur */}
              <ThemeToggle />
              <span>© {new Date().getFullYear()} Equimarge</span>
              <nav className="footer-links" aria-label="Informations légales">
                <Link href="/mentions-legales">Mentions légales</Link>
                <Link href="/conditions-generales">Conditions générales</Link>
                <Link href="/confidentialite">Confidentialité</Link>
              </nav>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
