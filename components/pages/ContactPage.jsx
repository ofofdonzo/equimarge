import { createClient } from '@/lib/supabase/server';
import { PRESTATIONS } from '@/components/offers';
import RequestForm from '@/components/RequestForm';
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_TEL } from '@/lib/contact';
import { formChoices, textsFor } from '@/lib/texts/index.mjs';

// `offer` : offre présélectionnée depuis la page Offres (?offre=rgpd…)
export default async function ContactPage({ lang, offer }) {
  const texts = textsFor(lang);
  const t = texts.contact;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const preselected = PRESTATIONS.some((o) => o.key === offer) ? [offer] : [];

  return (
    <div className="stack" style={{ gap: 40 }}>
      <section className="page-hero">
        <h1>{t.heading}</h1>
        <p className="lead" style={{ marginBottom: 0 }}>{t.lead}</p>
      </section>

      <div className="contact-direct">
        <div>
          <span className="eyebrow">{t.email}</span>
          <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
        </div>
        <div>
          <span className="eyebrow">{t.phone}</span>
          <a href={CONTACT_TEL}>{texts.site.phone}</a>
        </div>
        <div>
          <span className="eyebrow">{t.address}</span>
          <span>{texts.site.address}</span>
        </div>
      </div>

      <section className="section" id="devis">
        <div className="section-head">
          <h2>{t.formTitle}</h2>
        </div>
        <RequestForm
          key={preselected.join()}
          lang={lang}
          t={texts.form}
          choices={formChoices(lang)}
          userId={user?.id || null}
          defaultEmail={user?.email || ''}
          defaultTopics={preselected}
        />
      </section>
    </div>
  );
}
