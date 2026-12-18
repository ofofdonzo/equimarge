import Link from 'next/link';
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE, CONTACT_TEL } from '@/lib/contact';
import { alternatesFor } from '@/lib/i18n.mjs';

export const metadata = {
  title: 'Mentions légales | Equimarge',
  description:
    "Mentions légales d'Equimarge, SASU en constitution au capital de 2 000 € : éditeur, siège à L'Île-Saint-Denis, directeur de la publication et hébergeurs.",
  alternates: alternatesFor('legalNotice', 'fr'),
};

// Société en cours de constitution : après l'immatriculation, retirer « en cours de constitution » et ajouter
// le SIREN, « RCS Bobigny » (greffe du siège) et le n° de TVA intracommunautaire.
export default function Page() {
  return (
    <article className="legal">
      <h1>Mentions légales</h1>
      <h2>Éditeur du site</h2>
      <p>
        Equimarge, société par actions simplifiée unipersonnelle (SASU) en cours de constitution, au capital de 2 000 €<br />
        Président : Ousmane DONZO<br />
        Siège social : 1 rue du Bocage, 93450 L'Île-Saint-Denis, France<br />
        SIREN : en cours d'attribution<br />
        Téléphone : <a href={CONTACT_TEL}>{CONTACT_PHONE}</a><br />
        Contact : <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
      </p>
      <h2>Directeur de la publication</h2>
      <p>Ousmane DONZO, président</p>
      <h2>Hébergement</h2>
      <p>
        Site : Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis, téléphone : +1 415 691 1573.<br />
        Données : Supabase, 65 Chulia Street #38-02/03, OCBC Centre, Singapour 049513 ; serveurs situés dans l'Union
        européenne (région choisie à la création du projet).
      </p>
      <h2>Activité</h2>
      <p>
        Audit et accompagnement des entreprises en conformité (RGPD, délégué à la protection des données externalisé,
        intelligence artificielle, anti-blanchiment), réservés aux professionnels. Conditions d'utilisation et de vente : voir les <Link href="/conditions-generales">conditions générales</Link>.
      </p>
      <h2>Propriété intellectuelle</h2>
      <p>Les contenus du site (textes, logo, mise en page) sont la propriété d'Equimarge. Toute reproduction sans autorisation est interdite.</p>
      <h2>Responsabilité</h2>
      <p>
        Les missions de mise en conformité proposées par Equimarge relèvent de l'audit et de l'accompagnement
        opérationnel. Elles ne constituent pas des consultations juridiques.
      </p>
    </article>
  );
}
