// Sauvegarde complète du poste de travail : une archive ZIP avec toutes les données de l'activité.
// Tout se passe dans le navigateur, avec la session de l'administrateur et les règles d'accès de la base.
// Rien n'est ignoré en silence : ce qui n'a pas pu être lu est signalé dans `problems`, dans LISEZ-MOI.txt
// et dans le classeur. Testé dans tests/sauvegarde.test.mjs.
import { backupSheets, clientName } from './classeurs.mjs';
import { fileSize, storageName, todayISO } from './conformite.mjs';
import fr from './texts/espace/fr.mjs';
import { buildXlsx } from './xlsx.mjs';
import { crc32, zipParts } from './zip.mjs';

const BUCKET = 'dossiers';

// Tables sauvegardées, dans l'ordre de restauration : une table vient après celles qu'elle cite.
// key : clé primaire ; accounts : colonnes qui désignent un compte de connexion (absent de la sauvegarde).
export const TABLES = [
  { name: 'dossiers', label: 'Dossiers clients', key: ['id'], accounts: ['client_id'] },
  { name: 'diagnostic_requests', label: 'Demandes', key: ['id'], accounts: ['user_id'] },
  { name: 'request_tracking', label: 'Suivi des demandes', key: ['request_id'] },
  { name: 'request_notes', label: 'Notes', key: ['id'] },
  { name: 'dossier_answers', label: 'Réponses aux auto-diagnostics', key: ['dossier_id', 'question'] },
  { name: 'dossier_actions', label: 'Plans d’action', key: ['id'] },
  { name: 'dossier_records', label: 'Registres RGPD', key: ['id'] },
  { name: 'dossier_risks', label: 'Risques', key: ['id'] },
  { name: 'dossier_info_requests', label: 'Demandes d’informations', key: ['id'] },
  { name: 'dossier_documents', label: 'Documents (fiches)', key: ['id'], accounts: ['uploaded_by'] },
  { name: 'dossier_messages', label: 'Messages', key: ['id'], accounts: ['author'] },
];

// Tables laissées de côté volontairement. Un test vérifie que chaque table de supabase/schema.sql est
// soit sauvegardée, soit dans cette liste : une nouvelle table ne peut pas être oubliée.
export const NOT_SAVED = [
  'admins', 'push_subscriptions', 'device_tokens', // réglages techniques, refaits à la réinstallation
  'products', 'settings', 'ingredients', 'ingredient_prices', 'recipes', 'recipe_items', 'invoices', 'subscriptions', // ancien espace « marges », lisible par chaque client seulement
];

const reason = (error) => {
  const text = error?.message;
  return text && text !== '{}' ? text : 'accès refusé ou réponse illisible';
};

// Lit une table entière, page par page. Le nombre de lignes annoncé par la base est comparé à ce qui est reçu :
// si la base renvoie des pages plus courtes que prévu, ou si la table change entre deux pages, on le voit.
export async function readTable(supabase, { name, key }, pageSize = 1000) {
  let rows = [];
  for (let attempt = 0; attempt < 3; attempt++) {
    rows = [];
    let total = null;
    for (;;) {
      let page;
      try {
        let query = supabase.from(name).select('*', { count: 'exact' });
        for (const column of key) query = query.order(column);
        page = await query.range(rows.length, rows.length + pageSize - 1);
      } catch (error) {
        page = { error };
      }
      if (page.error) return { rows, problem: `lecture impossible (${reason(page.error)})` };
      if (typeof page.count !== 'number') return { rows, problem: 'nombre de lignes inconnu, lecture non vérifiable' };
      if (total !== null && page.count !== total) break; // la table a changé : on recommence
      total = page.count;
      rows.push(...page.data);
      if (rows.length === total) return { rows, problem: '' };
      if (!page.data.length || rows.length > total) break;
    }
  }
  return { rows, problem: 'la table a changé pendant la lecture, des lignes peuvent manquer' };
}

// Parcourt un dossier de l'espace de stockage, sous-dossiers compris. Chaque fichier est transmis à `add` dès
// qu'il est vu : si la liste s'interrompt, ceux d'avant sont gardés.
async function listFiles(bucket, prefix, add, depth = 0) {
  for (let offset = 0; ; ) {
    const { data, error } = await bucket.list(prefix, { limit: 100, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error) throw error;
    if (!data.length) return;
    for (const item of data) {
      // Un nom vide ou des sous-dossiers sans fin (dépôt anormal) feraient tourner la liste indéfiniment
      if (!item.name || depth > 10) throw new Error('sous-dossier anormal');
      const path = `${prefix}/${item.name}`;
      if (item.id === null) await listFiles(bucket, path, add, depth + 1);
      else add(path, item.metadata?.size);
    }
    offset += data.length;
  }
}

function uniqueName(used, name) {
  const dot = name.lastIndexOf('.') > name.lastIndexOf('/') ? name.lastIndexOf('.') : name.length;
  let free = name;
  for (let n = 2; used.has(free.toLowerCase()); n += 1) free = `${name.slice(0, dot)}-${n}${name.slice(dot)}`;
  used.add(free.toLowerCase());
  return free;
}

// Fichiers à prendre : ceux que liste l'espace de stockage et ceux que citent les fiches des documents.
async function collectFiles(supabase, data, onProgress) {
  const bucket = supabase.storage.from(BUCKET);
  const dossiers = new Map((data.dossiers || []).map((d) => [d.id, d]));
  const documents = data.dossier_documents || [];
  const ids = [...new Set([...dossiers.keys(), ...documents.map((d) => d.path.split('/')[0])])];
  const problems = [];
  const files = [];
  const used = new Set();

  for (const [i, id] of ids.entries()) {
    onProgress(`Liste des fichiers : dossier ${i + 1} sur ${ids.length}`);
    const client = clientName(dossiers.get(id), id);
    const sizes = new Map(documents.filter((d) => d.path.split('/')[0] === id).map((d) => [d.path, undefined]));
    try {
      await listFiles(bucket, id, (path, size) => sizes.set(path, size));
    } catch (error) {
      problems.push(`Fichiers de ${client} : liste impossible (${reason(error)}), des fichiers peuvent manquer`);
    }
    // Les noms viennent des clients : chaque partie est nettoyée, pour qu'aucun fichier ne sorte du dossier à l'ouverture.
    const folder = uniqueName(used, `fichiers/${storageName(client).slice(0, 40)}-${storageName(id).slice(0, 8)}`);
    for (const [path, size] of sizes) {
      const archive = uniqueName(used, [folder, ...path.split('/').slice(1).map(storageName)].join('/'));
      files.push({ id, client, folder, path, archive, expected: size, data: null, size: 0, problem: '' });
    }
  }

  for (const [i, f] of files.entries()) {
    onProgress(`Fichier ${i + 1} sur ${files.length}`);
    try {
      const { data: blob, error } = await bucket.download(f.path);
      if (error) throw error;
      const bytes = new Uint8Array(await blob.arrayBuffer());
      Object.assign(f, { data: blob, size: bytes.length, crc: crc32(bytes) });
      if (typeof f.expected === 'number' && f.expected !== f.size) f.problem = `fichier incomplet (octets reçus : ${f.size}, attendus : ${f.expected})`;
    } catch (error) {
      f.problem = `fichier non récupéré (${reason(error)})`;
    }
    if (f.problem) problems.push(`${f.client}, ${f.path} : ${f.problem}`);
  }
  return { files, problems };
}

const quote = (text) => `'${text.replace(/'/g, "''")}'`;
const ident = (name) => `"${name.replace(/"/g, '""')}"`;

// Script à coller dans Supabase > SQL Editor. Les données y sont des textes protégés : rien de ce qu'a écrit
// un client ne peut s'exécuter. Les déclencheurs (notifications, limites d'envoi, dates imposées) sont suspendus,
// mais pas les liens entre tables : une ligne orpheline annule toute la restauration.
export function restoreSql(tables, date) {
  const filled = tables.filter((t) => t.rows.length);
  return [
    `-- Restauration d'Equimarge, sauvegarde du ${date.toLocaleString('fr-FR')}. Mode d'emploi : LISEZ-MOI.txt`,
    '-- En cas d\'erreur, rien n\'est modifié. Les lignes déjà présentes dans la base sont gardées telles quelles.',
    'begin;',
    ...filled.flatMap(({ name, key, accounts = [], rows }) => {
      const columns = Object.keys(rows[0]);
      // Un compte qui n'existe plus est laissé vide : le client retrouve son dossier par son e-mail.
      const value = (c) => (accounts.includes(c) ? `(select u.id from auth.users u where u.id = r.${ident(c)})` : `r.${ident(c)}`);
      return [
        '',
        `alter table public.${name} disable trigger user;`,
        `insert into public.${name} (${columns.map(ident).join(', ')})`,
        `select ${columns.map(value).join(', ')}`,
        `from json_populate_recordset(null::public.${name}, ${quote(JSON.stringify(rows))}::json) r`,
        `on conflict (${key.map(ident).join(', ')}) do nothing;`,
        `alter table public.${name} enable trigger user;`,
      ];
    }),
    '',
    'commit;',
    '',
  ].join('\n');
}

function readme({ date, tables, files, problems }) {
  const saved = files.filter((f) => f.data);
  const folders = [...new Map(files.map((f) => [f.folder, f.id])).entries()];
  return [
    'SAUVEGARDE EQUIMARGE',
    `Faite le ${date.toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}`,
    '',
    problems.length ? `ATTENTION : SAUVEGARDE INCOMPLÈTE (${problems.length} problème${problems.length > 1 ? 's' : ''})` : 'Sauvegarde complète : toutes les tables et tous les fichiers ont été lus.',
    ...problems.map((p) => `- ${p}`),
    '',
    'CONFIDENTIEL',
    'Cette archive contient des données personnelles (clients, prospects, messages, documents).',
    'Rangez-la sur un disque chiffré, ne l\'envoyez pas par e-mail et supprimez les anciennes copies.',
    '',
    'CONTENU',
    '- equimarge.xlsx : toutes les données, à lire dans Excel',
    '- donnees/ : un fichier JSON par table, copie exacte de la base',
    '- restaurer.sql : les mêmes données, prêtes à être remises dans la base',
    '- fichiers/ : les documents, rangés par client (index.json donne leur emplacement d\'origine)',
    '',
    'Nombre de lignes par table :',
    ...tables.map((t) => `- ${t.label} (${t.name}) : ${t.rows.length}${t.problem ? ` ; INCOMPLET : ${t.problem}` : ''}`),
    `Nombre de fichiers : ${saved.length}${saved.length < files.length ? ` sur ${files.length}` : ''} (${fileSize(saved.reduce((s, f) => s + f.size, 0))})`,
    '',
    'NON INCLUS',
    '- Les comptes de connexion et les mots de passe : chaque client recrée son espace avec le même e-mail',
    '  et retrouve son dossier. Ses anciennes demandes restent visibles dans votre poste de travail.',
    '- Les réglages de Supabase et de Netlify, les clés secrètes et les alertes de vos appareils (voir README.md du site).',
    '- Les données de l\'ancien espace « marges » (produits, recettes, factures), que seul chaque client peut lire.',
    '',
    'RESTAURER',
    'Essayez d\'abord sur un projet Supabase vide, jamais directement sur la base en service.',
    '1. Nouveau projet Supabase : dans SQL Editor, exécutez tout le fichier supabase/schema.sql du site.',
    '   (Même projet, après une suppression par erreur : passez à l\'étape 2.)',
    '2. Dans SQL Editor, collez tout le contenu de restaurer.sql et cliquez Run. En cas d\'erreur, rien n\'est modifié.',
    '3. Comparez le nombre de lignes de chaque table (Table Editor) avec la liste ci-dessus.',
    '4. Dans Storage, ouvrez l\'espace « dossiers ». Pour chaque dossier ci-dessous, créez un dossier portant',
    '   l\'identifiant indiqué et déposez-y les fichiers, sans changer leur nom :',
    ...(folders.length ? folders.map(([folder, id]) => `   ${folder} -> ${id}`) : ['   (aucun fichier)']),
    '5. Nouveau projet : recréez votre compte administrateur et les réglages (README.md du site, étapes 3 à 5, 8 et 9).',
    '',
  ].join('\r\n');
}

// Lit toutes les données et renvoie l'archive : { name, blob, date, rows, files, problems }.
// Lève une erreur si la session n'est plus celle de l'administrateur : la base renverrait des listes vides.
export async function createBackup(supabase, { onProgress = () => {}, now = new Date() } = {}) {
  const isAdmin = async () => {
    const { data, error } = await supabase.rpc('is_admin');
    return !error && data === true;
  };
  if (!(await isAdmin())) throw new Error('votre session d’administrateur n’est pas reconnue. Reconnectez-vous, puis recommencez.');

  // Lecture dans l'ordre inverse de la restauration : une ligne ajoutée entre-temps ne peut pas citer une ligne absente.
  const read = new Map();
  for (const t of [...TABLES].reverse()) {
    onProgress(`Lecture : ${t.label}`);
    read.set(t.name, await readTable(supabase, t));
  }
  const tables = TABLES.map((t) => ({ ...t, ...read.get(t.name) }));
  const data = Object.fromEntries(tables.map((t) => [t.name, t.rows]));
  const { files, problems: fileProblems } = await collectFiles(supabase, data, onProgress);

  const problems = [...tables.filter((t) => t.problem).map((t) => `${t.label} (${t.name}) : ${t.problem}`), ...fileProblems];
  if (!(await isAdmin())) problems.push('La session d’administrateur a pris fin pendant la sauvegarde : des données peuvent manquer');

  onProgress('Écriture de l’archive');
  const enc = new TextEncoder();
  const json = (value) => enc.encode(JSON.stringify(value, null, 2));
  const saved = files.filter((f) => f.data);
  const parts = zipParts(
    [
      // Marque d'ordre des octets : les accents s'affichent bien dans tous les éditeurs de texte
      { name: 'LISEZ-MOI.txt', data: enc.encode('\uFEFF' + readme({ date: now, tables, files, problems })) },
      { name: 'equimarge.xlsx', data: buildXlsx(backupSheets({ texts: fr.dossier, data, tables, files, filesComplete: !fileProblems.length, problems })) },
      { name: 'restaurer.sql', data: enc.encode(restoreSql(tables, now)) },
      ...tables.map((t) => ({ name: `donnees/${t.name}${t.problem ? '.INCOMPLET' : ''}.json`, data: json(t.rows) })),
      { name: 'fichiers/index.json', data: json(saved.map((f) => ({ fichier: f.archive, emplacement: f.path, taille: f.size }))) },
      ...saved.map((f) => ({ name: f.archive, data: f.data, size: f.size, crc: f.crc })),
    ],
    now
  );
  return {
    name: `sauvegarde-equimarge-${todayISO(now)}.zip`,
    blob: new Blob(parts, { type: 'application/zip' }),
    date: now.toISOString(),
    rows: tables.reduce((n, t) => n + t.rows.length, 0),
    files: saved.length,
    problems,
  };
}

// ---------- Dernière sauvegarde faite sur cet appareil ----------
export const LAST_BACKUP_KEY = 'equimarge:sauvegarde';
const MAX_AGE_DAYS = 7;

// raw : texte gardé dans le navigateur ({ date, problems }) ; due : faut-il rappeler de sauvegarder ?
export function backupStatus(raw, now = new Date()) {
  let last = null;
  try {
    last = JSON.parse(raw);
  } catch {
    // Valeur illisible : comme si aucune sauvegarde n'avait été faite
  }
  const date = new Date(last?.date ?? NaN);
  if (Number.isNaN(date.getTime())) return { due: true, text: 'Aucune sauvegarde faite sur cet appareil.', reminder: 'À faire' };
  const age = (now - date) / 86400000;
  const text = `Dernière sauvegarde sur cet appareil : ${date.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}.`;
  if (age > MAX_AGE_DAYS) return { due: true, text, reminder: `Plus de ${MAX_AGE_DAYS} jours : à refaire` };
  if (last.problems) return { due: true, text, reminder: 'Incomplète : à refaire' };
  return { due: false, text, reminder: '' };
}
