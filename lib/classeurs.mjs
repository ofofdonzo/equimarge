// Feuilles des classeurs Excel : demandes reçues, dossier d'un client, et sauvegarde complète (tous les clients).
// Écriture du fichier : lib/xlsx.mjs. Testé dans tests/sauvegarde.test.mjs.
import { companySize, poleOf } from '../components/offers.js';
import { actionTitle, ANSWERS, domainLabel, domainScores, globalScore, isLate, labelIn, questionIn, QUESTIONS, riskLevel, scoreLevel, todayISO } from './conformite.mjs';
import { fill } from './i18n.mjs';

const day = (iso) => (iso ? todayISO(new Date(iso)) : '');
const dayTime = (iso) => (iso ? `${day(iso)} ${new Date(iso).toTimeString().slice(0, 5)}` : '');

// Demandes et leur suivi. tracking : lignes de request_tracking rangées par identifiant de demande.
export function requestsSheet(list, tracking) {
  return {
    name: 'Demandes',
    widths: [11, 28, 11, 22, 28, 15, 13, 34, 13, 12, 30, 11, 24, 20, 16, 60],
    rows: [
      ['Reçue le', 'Entreprise', 'SIREN', 'Contact', 'E-mail', 'Téléphone', 'Pôle', 'Domaines', 'Statut', 'Devis (€ HT)', 'Prochaine action', 'Pour le', 'Secteur', 'Effectif', "Chiffre d'affaires", 'Message'],
      ...list.map((r) => {
        const t = tracking[r.id] || {};
        return [
          day(r.created_at), r.company, r.siren || '', r.contact_name, r.email, r.phone || '',
          poleOf(r.offer), (r.topics || []).join(', '), r.status, t.amount === null || t.amount === undefined ? '' : Number(t.amount),
          t.next_action || '', t.next_action_at || '', r.sector || '', companySize(r.revenue_band).headcount, companySize(r.revenue_band).revenue, r.message || '',
        ];
      }),
    ],
  };
}

const pct = (v) => (v === null ? '' : { value: Math.round(v * 100) / 100, format: 'pct' });

// Dossier d'un client : une feuille par outil. t : textes dans la langue du client (section `dossier` de lib/texts/espace) ;
// le poste de travail et la sauvegarde passent les textes français.
export function dossierSheets(t, { answers, actions, records, risks, infos = [], documents = [] }, today = todayISO()) {
  const x = t.excel;
  const label = (value) => labelIn(t, value);
  const domain = (key) => label(domainLabel(key));
  const scores = domainScores(answers);
  const all = globalScore(scores);
  return [
    {
      name: x.summary,
      widths: [28, 10, 14, 22],
      rows: [
        x.summaryHead,
        ...scores.map((s) => [label(s.label), pct(s.score), label(scoreLevel(s.score).label), fill(x.answeredOf, { n: s.answered, total: s.total })]),
        [x.allDomains, pct(all), label(scoreLevel(all).label), ''],
      ],
    },
    {
      name: x.assessment,
      widths: [24, 70, 14, 60],
      rows: [
        x.assessmentHead,
        ...QUESTIONS.map((question) => {
          const q = questionIn(t, question);
          const a = answers[q.key];
          return [domain(q.domain), q.text, label(ANSWERS.find((o) => o.key === a)?.label) || x.noAnswer, a === 'non' || a === 'partiel' ? q.action : ''];
        }),
      ],
    },
    {
      name: x.actions,
      widths: [50, 24, 20, 12, 10, 10, 10],
      rows: [
        x.actionsHead,
        ...actions.map((a) => [actionTitle(t, a), domain(a.domain), a.owner, a.due_date || '', label(a.priority), label(a.status), isLate(a, today) ? x.yes : x.no]),
      ],
    },
    {
      name: x.register,
      widths: [28, 40, 22, 28, 36, 12, 32, 24, 26, 36],
      rows: [
        x.registerHead,
        ...records.map((r) => [r.name, r.purpose, label(r.legal_basis), r.data_subjects, r.data_categories, r.sensitive ? x.yes : x.no, r.recipients, r.transfers, r.retention, r.security]),
      ],
    },
    {
      name: x.risks,
      widths: [44, 24, 11, 8, 8, 9, 44, 10],
      rows: [
        x.risksHead,
        ...risks.map((r) => {
          const l = riskLevel(r.probability, r.impact);
          return [r.title, domain(r.domain), r.probability, r.impact, l.score, label(l.label), r.measure, label(r.status)];
        }),
      ],
    },
    {
      name: x.infos,
      widths: [44, 44, 12, 12, 60],
      rows: [
        x.infosHead,
        ...infos.map((i) => [i.title, i.details, i.due_date || '', label(i.status), i.response]),
      ],
    },
    {
      name: x.documents,
      widths: [44, 18, 12, 12],
      rows: [
        x.documentsHead,
        ...documents.map((d) => [d.name, d.kind === 'Livrable' ? x.deliverable : x.client, (d.created_at || '').slice(0, 10), Math.round(d.size / 1024)]),
      ],
    },
  ];
}

// ---------- Sauvegarde complète (lib/sauvegarde.mjs) ----------
const DOSSIER_LISTS = {
  actions: 'dossier_actions',
  records: 'dossier_records',
  risks: 'dossier_risks',
  infos: 'dossier_info_requests',
  documents: 'dossier_documents',
};

export const clientName = (d, id) => d?.company || d?.contact_name || d?.email || `Dossier ${String(id).slice(0, 8)}`;

// texts : textes des feuilles d'un dossier ; data : lignes de chaque table, rangées par nom de table ;
// tables, files et problems : état de la sauvegarde.
export function backupSheets({ texts, data, tables, files, filesComplete, problems }) {
  const rowsOf = (table) => data[table] || [];
  const dossiers = new Map(rowsOf('dossiers').map((d) => [d.id, d]));
  const requests = new Map(rowsOf('diagnostic_requests').map((r) => [r.id, r]));
  // Les lignes dont le dossier n'a pas pu être lu restent visibles, sous un nom provisoire
  const children = [...Object.values(DOSSIER_LISTS), 'dossier_answers'].flatMap(rowsOf);
  const ids = [...new Set([...dossiers.keys(), ...children.map((x) => x.dossier_id)])];
  const nameOf = (id) => clientName(dossiers.get(id), id);

  const contentOf = (id) => ({
    answers: Object.fromEntries(rowsOf('dossier_answers').filter((a) => a.dossier_id === id).map((a) => [a.question, a.answer])),
    ...Object.fromEntries(Object.entries(DOSSIER_LISTS).map(([key, table]) => [key, rowsOf(table).filter((x) => x.dossier_id === id)])),
  });
  // Mêmes feuilles que l'export d'un dossier, avec le nom du client en première colonne
  const perClient = ids.map((id) => ({ client: nameOf(id), sheets: dossierSheets(texts, contentOf(id)) }));
  const merged = dossierSheets(texts, { answers: {}, actions: [], records: [], risks: [] }).map((s, i) => ({
    name: s.name,
    widths: [28, ...s.widths],
    rows: [['Client', ...s.rows[0]], ...perClient.flatMap((c) => c.sheets[i].rows.slice(1).map((row) => [c.client, ...row]))],
  }));

  return [
    {
      name: 'Sauvegarde',
      widths: [34, 10, 70],
      rows: [
        ['Contenu', 'Nombre', 'État'],
        ...tables.map((t) => [t.label, t.rows.length, t.problem || 'Complet']),
        ['Fichiers des clients', files.filter((f) => f.data).length, filesComplete ? 'Complet' : 'Incomplet'],
        ...problems.map((p) => ['Problème signalé', '', p]),
      ],
    },
    requestsSheet(rowsOf('diagnostic_requests'), Object.fromEntries(rowsOf('request_tracking').map((t) => [t.request_id, t]))),
    {
      name: 'Notes',
      widths: [28, 17, 80],
      rows: [['Entreprise', 'Date', 'Note'], ...rowsOf('request_notes').map((n) => [requests.get(n.request_id)?.company || n.request_id, dayTime(n.created_at), n.body])],
    },
    {
      name: 'Dossiers clients',
      widths: [28, 24, 30, 24, 16, 12, 12, 14, 38],
      rows: [
        ['Entreprise', 'Contact', 'E-mail', 'Offre', 'Statut', 'Ouvert le', 'Modifié le', 'Compte client', 'Identifiant'],
        ...[...dossiers.values()].map((d) => [d.company, d.contact_name, d.email, d.offer, d.status, day(d.created_at), day(d.updated_at), d.client_id ? 'Oui' : 'Non', d.id]),
      ],
    },
    ...merged,
    {
      name: 'Messages',
      widths: [28, 17, 12, 80, 17],
      rows: [
        ['Client', 'Date', 'De', 'Message', 'Lu le'],
        ...rowsOf('dossier_messages').map((m) => [nameOf(m.dossier_id), dayTime(m.created_at), m.from_admin ? 'Equimarge' : 'Client', m.body, dayTime(m.read_at)]),
      ],
    },
    {
      name: 'Fichiers',
      widths: [28, 70, 80, 12, 60],
      rows: [
        ['Client', 'Fichier dans l’archive', 'Emplacement d’origine (espace « dossiers »)', 'Taille (Ko)', 'État'],
        ...files.map((f) => [f.client, f.data ? f.archive : '', f.path, f.data ? Math.round(f.size / 1024) : '', f.problem || 'Complet']),
      ],
    },
  ];
}
