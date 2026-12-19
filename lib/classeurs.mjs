// Feuilles des classeurs Excel : demandes reçues, dossier d'un client, et sauvegarde complète (tous les clients).
// Écriture du fichier : lib/xlsx.mjs. Testé dans tests/sauvegarde.test.mjs.
import { companySize, poleOf } from '../components/offers.js';
import { ANSWERS, domainLabel, domainScores, globalScore, isLate, QUESTIONS, riskLevel, scoreLevel, todayISO } from './conformite.mjs';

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

// Dossier d'un client : une feuille par outil.
export function dossierSheets({ answers, actions, records, risks, infos = [], documents = [] }, today = todayISO()) {
  const scores = domainScores(answers);
  const all = globalScore(scores);
  return [
    {
      name: 'Synthèse',
      widths: [28, 10, 14, 22],
      rows: [
        ['Domaine', 'Score', 'Niveau', 'Questions répondues'],
        ...scores.map((s) => [s.label, pct(s.score), scoreLevel(s.score).label, `${s.answered} sur ${s.total}`]),
        ['Ensemble des domaines', pct(all), scoreLevel(all).label, ''],
      ],
    },
    {
      name: 'Auto-diagnostic',
      widths: [24, 70, 14, 60],
      rows: [
        ['Domaine', 'Question', 'Réponse', 'Action recommandée'],
        ...QUESTIONS.map((q) => {
          const a = answers[q.key];
          return [domainLabel(q.domain), q.text, ANSWERS.find((x) => x.key === a)?.label || 'Sans réponse', a === 'non' || a === 'partiel' ? q.action : ''];
        }),
      ],
    },
    {
      name: 'Plan d’action',
      widths: [50, 24, 20, 12, 10, 10, 10],
      rows: [
        ['Action', 'Domaine', 'Responsable', 'Échéance', 'Priorité', 'Statut', 'En retard'],
        ...actions.map((a) => [a.title, domainLabel(a.domain), a.owner, a.due_date || '', a.priority, a.status, isLate(a, today) ? 'Oui' : 'Non']),
      ],
    },
    {
      name: 'Registre RGPD',
      widths: [28, 40, 22, 28, 36, 12, 32, 24, 26, 36],
      rows: [
        ['Traitement', 'Finalité', 'Base légale', 'Personnes concernées', 'Catégories de données', 'Données sensibles', 'Destinataires', 'Transferts hors UE', 'Durée de conservation', 'Mesures de sécurité'],
        ...records.map((r) => [r.name, r.purpose, r.legal_basis, r.data_subjects, r.data_categories, r.sensitive ? 'Oui' : 'Non', r.recipients, r.transfers, r.retention, r.security]),
      ],
    },
    {
      name: 'Risques',
      widths: [44, 24, 11, 8, 8, 9, 44, 10],
      rows: [
        ['Risque', 'Domaine', 'Probabilité', 'Impact', 'Score', 'Niveau', 'Mesure de maîtrise', 'Statut'],
        ...risks.map((r) => {
          const l = riskLevel(r.probability, r.impact);
          return [r.title, domainLabel(r.domain), r.probability, r.impact, l.score, l.label, r.measure, r.status];
        }),
      ],
    },
    {
      name: 'Demandes d’informations',
      widths: [44, 44, 12, 12, 60],
      rows: [
        ['Demande', 'Précisions', 'Échéance', 'Statut', 'Réponse du client'],
        ...infos.map((i) => [i.title, i.details, i.due_date || '', i.status, i.response]),
      ],
    },
    {
      name: 'Documents',
      widths: [44, 18, 12, 12],
      rows: [
        ['Document', 'Origine', 'Date', 'Taille (Ko)'],
        ...documents.map((d) => [d.name, d.kind === 'Livrable' ? 'Livrable Equimarge' : 'Client', (d.created_at || '').slice(0, 10), Math.round(d.size / 1024)]),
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

// data : lignes de chaque table, rangées par nom de table ; tables, files et problems : état de la sauvegarde.
export function backupSheets({ data, tables, files, filesComplete, problems }) {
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
  const perClient = ids.map((id) => ({ client: nameOf(id), sheets: dossierSheets(contentOf(id)) }));
  const merged = dossierSheets({ answers: {}, actions: [], records: [], risks: [] }).map((s, i) => ({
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
