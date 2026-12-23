import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import SpaceNav from '@/components/SpaceNav';
import { isMission, labelIn, QUESTIONS } from '@/lib/conformite.mjs';
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_TEL } from '@/lib/contact';
import { fill, langInfo, pathFor, plural } from '@/lib/i18n.mjs';
import { spaceTextsFor, textsFor } from '@/lib/texts/index.mjs';

// Accueil de l'espace client : ce que le client doit faire maintenant, tiré de son dossier et de ses demandes.
// Toutes les lectures passent par les règles d'accès de la base : le client ne reçoit que ses propres lignes.
export default async function SpaceHomePage({ lang }) {
  const texts = spaceTextsFor(lang);
  const t = texts.home;
  const DOSSIER = pathFor('spaceDossier', lang);
  const date = (iso) =>
    new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString(langInfo(lang).tag, { day: 'numeric', month: 'long' });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`${pathFor('login', lang)}?suite=${pathFor('space', lang)}`);

  // Dossier du client : le sien, celui qu'Equimarge a ouvert à son e-mail, ou un nouveau (auto-diagnostic)
  const { data: id } = await supabase.rpc('my_dossier');
  const [{ data: dossier }, { data: infos }, { count: unread }, { data: deliverables }, { count: answered }, { data: requests }] = await Promise.all([
    id ? supabase.from('dossiers').select('company,offer,status').eq('id', id).maybeSingle() : Promise.resolve({ data: null }),
    id
      ? supabase.from('dossier_info_requests').select('id,title,due_date').eq('dossier_id', id).eq('status', 'À fournir').order('due_date', { nullsFirst: false })
      : Promise.resolve({ data: [] }),
    id
      ? supabase.from('dossier_messages').select('id', { count: 'exact', head: true }).eq('dossier_id', id).eq('from_admin', true).is('read_at', null)
      : Promise.resolve({ count: 0 }),
    id
      ? supabase.from('dossier_documents').select('id,name,created_at').eq('dossier_id', id).eq('kind', 'Livrable').order('created_at', { ascending: false }).limit(3)
      : Promise.resolve({ data: [] }),
    id
      ? supabase.from('dossier_answers').select('question', { count: 'exact', head: true }).eq('dossier_id', id)
      : Promise.resolve({ count: 0 }),
    supabase.from('diagnostic_requests').select('id,status').eq('user_id', user.id),
  ]);

  const mission = isMission(dossier);
  const quotes = (requests || []).filter((r) => r.status === 'Devis envoyé').length;
  const open = (requests || []).filter((r) => r.status === 'Nouvelle' || r.status === 'Contactée').length;
  const total = QUESTIONS.length;
  const today = new Date().toISOString().slice(0, 10);

  // Ce que le client doit faire, du plus urgent au moins urgent
  const todo = [];
  for (const i of infos || []) {
    const late = i.due_date && i.due_date < today;
    todo.push({
      key: i.id,
      title: i.title,
      text: i.due_date ? fill(late ? t.late : t.due, { date: date(i.due_date) }) : t.question,
      href: `${DOSSIER}?onglet=questions`,
      cta: t.reply,
      state: late ? 'bad' : 'warn',
    });
  }
  if (unread > 0) {
    todo.push({ key: 'messages', title: plural(t.messages, unread, lang), text: t.messagesText, href: `${DOSSIER}?onglet=messages`, cta: t.read, state: 'warn' });
  }
  if (quotes > 0) {
    todo.push({ key: 'devis', title: plural(t.quotes, quotes, lang), text: t.quotesText, href: pathFor('spaceRequests', lang), cta: t.see, state: 'warn' });
  }
  if (!mission && (answered || 0) < total) {
    todo.push({
      key: 'diagnostic',
      title: answered ? t.finish : t.start,
      text: answered ? plural(t.answered, answered, lang, { total }) : fill(t.duration, { total }),
      href: DOSSIER,
      cta: answered ? t.continue : t.begin,
      state: 'none',
    });
  }
  if (!mission && (answered || 0) >= total && open === 0 && quotes === 0) {
    todo.push({ key: 'contact', title: t.quote, text: t.quoteText, href: pathFor('contact', lang), cta: t.ask, state: 'none' });
  }

  return (
    <div className="stack">
      <SpaceNav lang={lang} current="space" />
      <div>
        <span className="eyebrow">{t.eyebrow}{dossier?.company ? ` · ${dossier.company}` : ''}</span>
        <h1>{t.heading}</h1>
      </div>

      <section className="panel">
        {todo.length ? (
          <ul className="todo-list">
            {todo.map((item) => (
              <li key={item.key}>
                <span className={'todo-dot ' + item.state} aria-hidden="true" />
                <span className="due-title">
                  <b>{item.title}</b>
                  <span className="note">{item.text}</span>
                </span>
                <Link className="btn ghost sm" href={item.href}>{item.cta}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ margin: 0 }}>{t.nothing}</p>
        )}
      </section>

      <div className="grid2">
        <section className="panel">
          <h2>{t.dossier}</h2>
          <p className="note" style={{ marginTop: 0 }}>
            {mission
              ? `${labelIn(texts.dossier, dossier.offer) || t.mission} · ${labelIn(texts.dossier, dossier.status)}`
              : t.noMission}
          </p>
          {deliverables?.length ? (
            <>
              <h3 className="mini">{t.deliverables}</h3>
              <ul className="due-list">
                {deliverables.map((d) => (
                  <li key={d.id} style={{ gridTemplateColumns: 'minmax(0, 1fr) auto' }}>
                    <span className="due-title"><b>{d.name}</b></span>
                    <span className="note">{date(d.created_at)}</span>
                  </li>
                ))}
              </ul>
              <p style={{ marginBottom: 0 }}><Link href={`${DOSSIER}?onglet=livrables`}>{t.allDeliverables}</Link></p>
            </>
          ) : (
            <p style={{ marginBottom: 0 }}><Link href={DOSSIER}>{t.open}</Link></p>
          )}
        </section>
        <section className="panel">
          <h2>{t.requests}</h2>
          <p className="note" style={{ marginTop: 0 }}>
            {requests?.length
              ? `${plural(t.sent, requests.length, lang)}${open ? fill(t.pending, { n: open }) : ''}.`
              : t.noRequest}
          </p>
          <p style={{ marginBottom: 0 }}>
            {requests?.length
              ? <Link href={pathFor('spaceRequests', lang)}>{t.follow}</Link>
              : <Link href={pathFor('contact', lang)}>{t.quote}</Link>}
          </p>
        </section>
      </div>

      <section className="panel callout contact-card">
        <div>
          <h2>{t.contactTitle}</h2>
          <p className="note" style={{ margin: 0 }}>{t.contact}{mission ? t.contactMission : ''}</p>
        </div>
        <div className="row">
          {mission && <Link className="btn sm" href={`${DOSSIER}?onglet=messages`}>{t.write}</Link>}
          <a className={'btn sm' + (mission ? ' ghost' : '')} href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
          <a className="btn ghost sm" href={CONTACT_TEL}>{textsFor(lang).site.phone}</a>
        </div>
      </section>
    </div>
  );
}
