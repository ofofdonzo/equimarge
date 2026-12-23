// Agenda du poste de travail : relances des demandes et échéances des dossiers, rangées par jour (heure de Paris).
// Fonctions pures, testées dans tests/agenda.test.mjs.

// Jour à Paris (AAAA-MM-JJ), décalé de `days` jours. Le décalage porte sur le calendrier et non sur les heures :
// les jours de changement d'heure durent 23 h ou 25 h.
export function parisDay(days = 0, now = new Date()) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(now);
  const d = new Date(today + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Lignes de la base (avec la demande ou le dossier lié) réunies en une seule liste, de la plus ancienne à la plus récente
export function agendaItems({ tracking, infos, actions }) {
  const company = (row) => row.dossiers?.company || 'Dossier sans nom';
  return [
    ...(tracking || []).map((t) => ({
      key: 'r' + t.request_id,
      kind: 'relance',
      date: t.next_action_at,
      title: t.next_action || 'Relancer',
      who: [t.diagnostic_requests.company, t.diagnostic_requests.contact_name, t.diagnostic_requests.status].filter(Boolean).join(' · '),
      href: `/admin?demande=${t.request_id}`,
    })),
    ...(infos || []).map((i) => ({
      key: 'i' + i.id,
      kind: 'info',
      date: i.due_date,
      title: i.title || 'Demande d’information',
      who: company(i),
      href: `/admin/clients/${i.dossier_id}`,
    })),
    ...(actions || []).map((a) => ({
      key: 'a' + a.id,
      kind: 'action',
      date: a.due_date,
      title: a.title || 'Action sans titre',
      who: [company(a), a.owner, a.status].filter(Boolean).join(' · '),
      href: `/admin/clients/${a.dossier_id}`,
    })),
  ].sort((x, y) => x.date.localeCompare(y.date) || x.kind.localeCompare(y.kind));
}

// En retard, puis un groupe par jour demandé (même vide)
export function groupByDay(items, days) {
  return {
    late: items.filter((i) => i.date < days[0]),
    days: days.map((date) => ({ date, list: items.filter((i) => i.date === date) })),
  };
}
