import { createClient } from '@/lib/supabase/server';
import { PRESTATIONS } from '@/components/offers';
import RequestForm from '@/components/RequestForm';
import { ADDRESS, CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE, CONTACT_TEL } from '@/lib/contact';

export const metadata = {
  title: 'Contact et demande de devis | Equimarge',
  description:
    'Demandez un devis pour la mise en conformité RGPD, le DPO externalisé, la conformité IA ou l’anti-blanchiment. Réponse sous 48 h ouvrées, par e-mail ou par téléphone.',
  alternates: { canonical: '/contact' },
};
export const dynamic = 'force-dynamic';

export default async function Page(props) {
  const searchParams = await props.searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Offre présélectionnée depuis la page Offres (?offre=rgpd…)
  const preselected = PRESTATIONS.some((o) => o.key === searchParams?.offre) ? [searchParams.offre] : [];

  return (
    <div className="stack" style={{ gap: 40 }}>
      <section className="page-hero">
        <h1>Contact</h1>
        <p className="lead" style={{ marginBottom: 0 }}>
          Pour un devis, remplissez le formulaire ci-dessous. Nous répondons sous 48&nbsp;h ouvrées. La demande ne vous
          engage pas.
        </p>
      </section>

      <div className="contact-direct">
        <div>
          <span className="eyebrow">E-mail</span>
          <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
        </div>
        <div>
          <span className="eyebrow">Téléphone</span>
          <a href={CONTACT_TEL}>{CONTACT_PHONE}</a>
        </div>
        <div>
          <span className="eyebrow">Adresse</span>
          <span>{ADDRESS}</span>
        </div>
      </div>

      <section className="section" id="devis">
        <div className="section-head">
          <h2>Demande de devis</h2>
        </div>
        <RequestForm
          key={preselected.join()}
          userId={user?.id || null}
          defaultEmail={user?.email || ''}
          defaultTopics={preselected}
        />
      </section>
    </div>
  );
}
