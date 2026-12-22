import Fill from '@/components/Fill';
import { CONTACT_EMAIL, CONTACT_MAILTO } from '@/lib/contact';

// Ce que la suppression du compte efface et conserve (réglages du compte sur le site et dans l'application).
// `t` : section `deletion` de lib/texts/espace, qui contient aussi le mot à écrire pour confirmer.
export default function DeletionNotice({ t }) {
  return (
    <ul className="note" style={{ margin: 0, paddingLeft: 18 }}>
      <li>{t.erased}</li>
      <li><Fill text={t.kept} email={<a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>} /></li>
    </ul>
  );
}
