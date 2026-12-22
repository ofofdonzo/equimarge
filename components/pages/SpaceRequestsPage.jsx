import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import SpaceNav from '@/components/SpaceNav';
import { AUTOMATION_OFFER } from '@/components/offers';
import { labelIn } from '@/lib/conformite.mjs';
import { langInfo, pathFor } from '@/lib/i18n.mjs';
import { spaceTextsFor } from '@/lib/texts/index.mjs';

// Couleur de chaque étape ; ce que le client lit est dans `requests.steps` (lib/texts/espace)
const STATE = { Nouvelle: 'none', Contactée: 'warn', 'Devis envoyé': 'warn', Gagnée: 'ok', Perdue: 'none' };

export default async function SpaceRequestsPage({ lang }) {
  const texts = spaceTextsFor(lang);
  const t = texts.requests;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`${pathFor('login', lang)}?suite=${pathFor('spaceRequests', lang)}`);

  const { data: requests, error } = await supabase
    .from('diagnostic_requests')
    .select('id,offer,topics,company,status,created_at,dossier_id')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="stack">
      <SpaceNav lang={lang} current="spaceRequests" />
      <div>
        <span className="eyebrow">{t.eyebrow}</span>
        <h1>{t.heading}</h1>
        <p className="lead" style={{ marginBottom: 0 }}>{t.lead}</p>
      </div>

      {error && <p className="err" role="alert">{t.failed}</p>}

      <section className="panel">
        <h2>{t.follow}</h2>
        {requests?.length ? (
          <ul className="due-list">
            {requests.map((r) => {
              const status = t.steps[r.status] ? r.status : 'Nouvelle';
              const topics = r.topics?.length ? r.topics.map((topic) => labelIn(texts.dossier, topic)).join(', ') : null;
              return (
                <li key={r.id}>
                  <span className="due-date">{new Date(r.created_at).toLocaleDateString(langInfo(lang).tag)}</span>
                  <span className="due-title">
                    <b>{r.offer === AUTOMATION_OFFER ? t.automation : t.compliance}</b>
                    <span className="note">
                      {[r.company, topics, t.steps[status].text].filter(Boolean).join(' · ')}
                      {r.dossier_id && r.status === 'Gagnée' && <> <Link href={pathFor('spaceDossier', lang)}>{t.open}</Link></>}
                    </span>
                  </span>
                  <span className={'pill ' + STATE[status]}>{t.steps[status].label}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="note" style={{ margin: 0 }}>{t.none}</p>
        )}
      </section>

      <section>
        <h2>{t.newTitle}</h2>
        <ul className="linklist">
          <li>
            <Link href={pathFor('contact', lang)}><b>{t.quote}</b><span>{t.quoteText}</span></Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
