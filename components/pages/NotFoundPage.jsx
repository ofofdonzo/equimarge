import Link from 'next/link';
import Fill from '@/components/Fill';
import { ClipboardList, Shield } from '@/components/icons';
import { CONTACT_EMAIL, CONTACT_MAILTO } from '@/lib/contact';
import { pathFor } from '@/lib/i18n.mjs';
import { textsFor } from '@/lib/texts/index.mjs';

// Page affichée pour toute adresse qui n'existe pas (erreur 404)
export default function NotFoundPage({ lang }) {
  const texts = textsFor(lang);
  const t = texts.notFound;
  return (
    <section className="notfound">
      <p className="notfound-code" aria-hidden="true">404</p>
      <h1>{t.heading}</h1>
      <p className="lead">{t.lead}</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <Link href={pathFor('home', lang)} className="btn lg">{t.home}</Link>
      </div>
      <div className="notfound-links">
        <Link href={pathFor('offers', lang)} className="notfound-link">
          <span className="topic-icon"><Shield size={20} /></span>
          <span><b>{texts.nav.offers}</b><small>{t.offers}</small></span>
        </Link>
        <Link href={pathFor('assessment', lang)} className="notfound-link">
          <span className="topic-icon"><ClipboardList size={20} /></span>
          <span><b>{texts.nav.assessment}</b><small>{t.assessment}</small></span>
        </Link>
      </div>
      <p className="note">
        <Fill text={t.broken} email={<a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>} />
      </p>
    </section>
  );
}
