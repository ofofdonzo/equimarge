import Link from 'next/link';
import TranslationNote from '@/components/TranslationNote';
import { ADDRESS, CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE_INTL, CONTACT_TEL } from '@/lib/contact';
import { alternatesFor } from '@/lib/i18n.mjs';

export const metadata = {
  title: 'Legal notice | Equimarge',
  description:
    "Legal notice of Equimarge, a French SASU in the process of being formed with a share capital of €2,000: publisher, registered office in L'Île-Saint-Denis, publication director and hosting providers.",
  alternates: alternatesFor('legalNotice', 'en'),
};

// Traduction de app/(fr)/mentions-legales/page.jsx : à modifier en même temps que la version française.
export default function Page() {
  return (
    <article className="legal">
      <h1>Legal notice</h1>
      <TranslationNote page="legalNotice" lang="en" />
      <h2>Publisher of the website</h2>
      <p>
        Equimarge, a French simplified joint-stock company with a single shareholder (SASU) in the process of being formed, with a share capital of €2,000<br />
        President: Ousmane DONZO<br />
        Registered office: {ADDRESS}, France<br />
        SIREN (French company number): pending<br />
        Phone: <a href={CONTACT_TEL}>{CONTACT_PHONE_INTL}</a><br />
        Contact: <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
      </p>
      <h2>Publication director</h2>
      <p>Ousmane DONZO, president</p>
      <h2>Hosting</h2>
      <p>
        Website: Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, United States, phone: +1 415 691 1573.<br />
        Data: Supabase, 65 Chulia Street #38-02/03, OCBC Centre, Singapore 049513; servers located in the European Union
        (region chosen when the project was created).
      </p>
      <h2>Business activity</h2>
      <p>
        Compliance audit and support for companies (GDPR, outsourced data protection officer, artificial intelligence,
        anti-money laundering), for professional clients only. Terms of use and sale: see the{' '}
        <Link href="/en/terms">terms and conditions</Link>.
      </p>
      <h2>Intellectual property</h2>
      <p>The content of the website (texts, logo, layout) is the property of Equimarge. Any reproduction without permission is prohibited.</p>
      <h2>Liability</h2>
      <p>
        The compliance assignments offered by Equimarge consist of audit and operational support. They do not constitute
        legal advice.
      </p>
    </article>
  );
}
