import Link from 'next/link';
import AdminNav from '@/components/AdminNav';
import { agendaItems, groupByDay, parisDay } from '@/lib/agenda.mjs';
import { requireAdmin, Restricted } from '../guard';

export const metadata = { title: 'Agenda | Equimarge', robots: { index: false }, manifest: '/poste.webmanifest' };
export const dynamic = 'force-dynamic';

const dayLabel = (iso) =>
  new Date(iso + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const shortDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const capital = (s) => s[0].toUpperCase() + s.slice(1);

const OPEN_STATUSES = ['Nouvelle', 'Contactée', 'Devis envoyé'];
const KINDS = {
  relance: { label: 'Relance', className: 'warn' },
  info: { label: 'Réponse attendue', className: '' },
  action: { label: 'Plan d’action', className: '' },
};

// Agenda du poste de travail : relances des demandes et échéances des dossiers, en retard puis jour par jour
// sur les 7 prochains jours. Les lectures passent par les règles d'accès : réservées à l'administrateur.
export default async function Page() {
  const { supabase, isAdmin } = await requireAdmin('/admin/agenda');
  if (!isAdmin) return <Restricted />;

  const week = Array.from({ length: 7 }, (_, n) => parisDay(n));
  const today = week[0];
  const end = week[6];

  const [tracking, infos, actions] = await Promise.all([
    supabase
      .from('request_tracking')
      .select('request_id,next_action,next_action_at,diagnostic_requests!inner(company,contact_name,status)')
      .in('diagnostic_requests.status', OPEN_STATUSES)
      .lte('next_action_at', end),
    supabase.from('dossier_info_requests').select('id,dossier_id,title,due_date,dossiers(company)').eq('status', 'À fournir').lte('due_date', end),
    supabase.from('dossier_actions').select('id,dossier_id,title,owner,due_date,status,dossiers(company)').neq('status', 'Terminé').lte('due_date', end),
  ]);
  const failed = [tracking, infos, actions].find((r) => r.error);
  const { late, days } = groupByDay(agendaItems({ tracking: tracking.data, infos: infos.data, actions: actions.data }), week);

  return (
    <div className="stack">
      <AdminNav current="agenda" />
      <div>
        <span className="eyebrow">Administration</span>
        <h1>Agenda</h1>
        <p className="lead" style={{ marginBottom: 0 }}>
          Les relances de vos demandes et les échéances de vos dossiers, du {shortDate(today)} au {shortDate(end)}.
        </p>
      </div>

      {failed && <p className="err" role="alert">Une partie de l’agenda n’a pas pu être chargée : {failed.error.message}</p>}

      {late.length > 0 && (
        <section className="panel agenda-day late">
          <h2>En retard <span className="pill bad">{late.length}</span></h2>
          <AgendaList items={late} showDate />
        </section>
      )}

      {days.map(({ date, list }, n) => (
        <section key={date} className={'panel agenda-day' + (list.length ? '' : ' empty-day')}>
          <h2>{n === 0 ? 'Aujourd’hui' : n === 1 ? 'Demain' : capital(dayLabel(date))}{n < 2 && <span className="note"> · {dayLabel(date)}</span>}</h2>
          {list.length ? <AgendaList items={list} /> : <p className="note" style={{ margin: 0 }}>Rien de prévu.</p>}
        </section>
      ))}
    </div>
  );
}

function AgendaList({ items, showDate = false }) {
  return (
    <ul className="todo-list">
      {items.map((i) => (
        <li key={i.key}>
          <span className={'todo-dot ' + (showDate ? 'bad' : KINDS[i.kind].className)} aria-hidden="true" />
          <span className="due-title">
            <b>{i.title}</b>
            <span className="note">
              {KINDS[i.kind].label} · {i.who}
              {showDate ? ` · prévu le ${shortDate(i.date)}` : ''}
            </span>
          </span>
          <Link className="btn ghost sm" href={i.href}>Ouvrir</Link>
        </li>
      ))}
    </ul>
  );
}
