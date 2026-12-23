import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import SpaceNav from '@/components/SpaceNav';
import Workspace from '@/app/(fr)/tableau-de-bord/conformite/Workspace';
import { loadDossier } from '@/app/(fr)/tableau-de-bord/conformite/load';
import { isMission, labelIn } from '@/lib/conformite.mjs';
import { fill, pathFor } from '@/lib/i18n.mjs';
import { spaceTextsFor } from '@/lib/texts/index.mjs';

// Onglets du dossier accessibles par l'adresse (?onglet=…, dans toutes les langues), depuis l'accueil de l'espace client
const CLIENT_TAB_PARAMS = { questions: 'infos', documents: 'documents', livrables: 'livrables', messages: 'messages' };

const STATE = { 'En cours': 'warn', Terminé: 'ok', Suspendu: 'none', 'Auto-diagnostic': 'none' };

// `tab` : onglet demandé par l'adresse (questions, documents, livrables ou messages)
export default async function SpaceDossierPage({ lang, tab }) {
  const texts = spaceTextsFor(lang);
  const t = texts.dossierPage;
  const initialTab = CLIENT_TAB_PARAMS[tab] || null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`${pathFor('login', lang)}?suite=${pathFor('spaceDossier', lang)}`);

  // Dossier du client : le sien, celui qu'Equimarge a ouvert à son e-mail, ou un nouveau (auto-diagnostic)
  const { data: id, error } = await supabase.rpc('my_dossier');
  const loaded = id ? await loadDossier(supabase, id) : null;

  if (error || !loaded?.dossier) {
    return (
      <div className="stack">
        <SpaceNav lang={lang} current="spaceDossier" />
        <p className="err" role="alert">{t.failed}</p>
      </div>
    );
  }
  const { dossier, initial, failed } = loaded;
  const mission = isMission(dossier);
  const offer = labelIn(texts.dossier, dossier.offer);

  return (
    <div className="stack">
      <SpaceNav lang={lang} current="spaceDossier" />
      <div>
        <div className="row" style={{ gap: 8 }}>
          <span className="eyebrow">{mission ? t.eyebrow : t.assessment}</span>
          {mission && <span className={'pill ' + STATE[dossier.status]}>{labelIn(texts.dossier, dossier.status)}</span>}
        </div>
        <h1>{mission ? (dossier.company ? fill(t.headingCompany, { company: dossier.company }) : t.heading) : t.assessmentHeading}</h1>
        <p className="lead" style={{ marginBottom: 0 }}>
          {mission ? (offer ? fill(t.leadOffer, { offer }) : t.lead) : t.assessmentLead}
        </p>
      </div>
      <Workspace role="client" t={texts.dossier} dossier={dossier} initial={initial} setupMissing={failed} initialTab={initialTab} />
    </div>
  );
}
