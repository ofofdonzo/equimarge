import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { backupStatus, createBackup, NOT_SAVED, readTable, restoreSql, TABLES } from '../lib/sauvegarde.mjs';
import { zipParts } from '../lib/zip.mjs';
import { readZip, unzip } from './lire-zip.mjs';

const NOW = new Date('2026-12-19T10:30:00');
const D1 = '11111111-aaaa-4aaa-8aaa-000000000001';
const D2 = '22222222-bbbb-4bbb-8bbb-000000000002';
const R1 = '33333333-cccc-4ccc-8ccc-000000000003';

// Fausse base : mêmes réponses que supabase-js, sans réseau. `cap` imite la limite de lignes du serveur.
function fakeSupabase({ tables = {}, files = {}, cap = 1000, errors = {}, admin = () => true, onPage = () => {}, listError = null, listFrom = 0 } = {}) {
  const calls = { pages: 0 };
  return {
    calls,
    rpc: async () => ({ data: admin(), error: null }),
    from(name) {
      const keys = [];
      const query = {
        select: () => query,
        order: (k) => { keys.push(k); return query; },
        range: async (from, to) => {
          calls.pages += 1;
          onPage(name, from);
          if (errors[name]) return { data: null, count: null, error: { message: errors[name] } };
          const all = [...(tables[name] || [])].sort((a, b) => keys.map((k) => String(a[k]).localeCompare(String(b[k]))).find(Boolean) || 0);
          return { data: all.slice(from, Math.min(to + 1, from + cap)), count: all.length, error: null };
        },
      };
      return query;
    },
    storage: {
      from: () => ({
        list: async (prefix, { limit, offset }) => {
          if (listError && offset >= listFrom) return { data: null, error: { message: listError } };
          const names = new Map();
          for (const [path, body] of Object.entries(files)) {
            if (!path.startsWith(prefix + '/')) continue;
            const [name, ...rest] = path.slice(prefix.length + 1).split('/');
            names.set(name, rest.length ? { name, id: null, metadata: null } : { name, id: path, metadata: { size: body.listed ?? Buffer.byteLength(body.text ?? body) } });
          }
          return { data: [...names.values()].slice(offset, offset + Math.min(limit, 2)), error: null };
        },
        download: async (path) =>
          path in files ? { data: new Blob([files[path].text ?? files[path]]), error: null } : { data: null, error: { message: '{}' } },
      }),
    },
  };
}

const sample = () => ({
  tables: {
    dossiers: [
      { id: D1, company: 'Café de l’Île', contact_name: 'A. Test', email: 'a@exemple.fr', client_id: 'compte-1', offer: 'RGPD', status: 'En cours', created_at: '2026-12-01T09:00:00Z', updated_at: '2026-12-02T09:00:00Z' },
      { id: D2, company: '', contact_name: '', email: 'b@exemple.fr', client_id: null, offer: '', status: 'Auto-diagnostic', created_at: '2026-12-03T09:00:00Z', updated_at: '2026-12-03T09:00:00Z' },
    ],
    diagnostic_requests: [{ id: R1, company: 'Café de l’Île', contact_name: 'A. Test', email: 'a@exemple.fr', offer: 'Conformité', topics: ['RGPD'], status: 'Gagnée', user_id: 'compte-1', dossier_id: D1, message: "L'essai", created_at: '2026-12-01T08:00:00Z' }],
    request_tracking: [{ request_id: R1, amount: 1200, next_action: 'Appeler', next_action_at: '2026-12-20' }],
    request_notes: [{ id: 'n1', request_id: R1, body: 'Note privée', created_at: '2026-12-01T08:30:00Z' }],
    dossier_answers: [{ dossier_id: D1, question: 'rgpd_registre', answer: 'non' }],
    dossier_actions: [{ id: 'a1', dossier_id: D1, domain: 'rgpd', title: 'Tenir le registre', owner: '', due_date: null, priority: 'Haute', status: 'À faire' }],
    dossier_documents: [{ id: 'f1', dossier_id: D1, kind: 'Client', name: 'Contrat.pdf', path: `${D1}/f1-Contrat.pdf`, size: 7, created_at: '2026-12-02T09:00:00Z' }],
    dossier_messages: [{ id: 'm1', dossier_id: D1, author: 'compte-1', from_admin: false, body: 'Bonjour', read_at: null, created_at: '2026-12-02T10:00:00Z' }],
  },
  files: { [`${D1}/f1-Contrat.pdf`]: 'contrat', [`${D1}/sans-fiche.txt`]: 'seul', [`${D1}/sous/plan.txt`]: 'plan', [`${D2}/b.txt`]: 'b' },
});

async function backup(options) {
  const supabase = fakeSupabase(options);
  const result = await createBackup(supabase, { now: NOW });
  const bytes = new Uint8Array(await result.blob.arrayBuffer());
  return { ...result, zip: readZip(bytes), book: readZip(unzip(bytes)['equimarge.xlsx']) };
}

test('l’archive contient les tables, le classeur, les fichiers par client et le mode d’emploi', async () => {
  const data = sample();
  const { name, zip, rows, files, problems } = await backup(data);
  assert.equal(name, 'sauvegarde-equimarge-2026-12-19.zip');
  assert.deepEqual(problems, []);
  assert.equal(rows, 9);
  assert.equal(files, 4);
  for (const t of TABLES) assert.deepEqual(JSON.parse(zip[`donnees/${t.name}.json`]), data.tables[t.name] || [], t.name);

  // Les fichiers sans fiche et ceux des sous-dossiers sont pris aussi
  assert.equal(zip['fichiers/Cafe-de-l-Ile-11111111/f1-Contrat.pdf'], 'contrat');
  assert.equal(zip['fichiers/Cafe-de-l-Ile-11111111/sans-fiche.txt'], 'seul');
  assert.equal(zip['fichiers/Cafe-de-l-Ile-11111111/sous/plan.txt'], 'plan');
  assert.equal(zip['fichiers/b-exemple.fr-22222222/b.txt'], 'b');
  assert.deepEqual(
    JSON.parse(zip['fichiers/index.json']).find((f) => f.fichier.endsWith('plan.txt')),
    { fichier: 'fichiers/Cafe-de-l-Ile-11111111/sous/plan.txt', emplacement: `${D1}/sous/plan.txt`, taille: 4 }
  );

  const txt = zip['LISEZ-MOI.txt'];
  assert.ok(txt.startsWith('\uFEFFSAUVEGARDE EQUIMARGE'));
  assert.match(txt, /19 décembre 2026/);
  assert.match(txt, /Sauvegarde complète/);
  assert.match(txt, /Dossiers clients \(dossiers\) : 2/);
  assert.match(txt, /Nombre de fichiers : 4 /);
  assert.match(txt, /comptes de connexion/);
  assert.match(txt, /disque chiffré/);
  assert.ok(txt.includes(`fichiers/Cafe-de-l-Ile-11111111 -> ${D1}`));
});

test('le classeur réunit tous les clients, une feuille par sujet', async () => {
  const { book } = await backup(sample());
  const names = [...book['xl/workbook.xml'].matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(names, ['Sauvegarde', 'Demandes', 'Notes', 'Dossiers clients', 'Synthèse', 'Auto-diagnostic', 'Plan d’action', 'Registre RGPD', 'Risques', 'Demandes d’informations', 'Documents', 'Messages', 'Fichiers']);
  const sheet = (name) => book[`xl/worksheets/sheet${names.indexOf(name) + 1}.xml`];
  assert.ok(!/Incomplet|Problème/.test(sheet('Sauvegarde')));
  assert.ok(sheet('Demandes').includes('<v>1200</v>'));
  assert.ok(sheet('Notes').includes('Note privée'));
  assert.match(sheet('Plan d’action'), /Café de l’Île.*Tenir le registre/);
  assert.match(sheet('Messages'), /Café de l’Île.*Client.*Bonjour/);
  assert.ok(sheet('Fichiers').includes('sans-fiche.txt'));
});

test('readTable lit toutes les pages, même si le serveur en renvoie de plus courtes', async () => {
  const rows = Array.from({ length: 2345 }, (_, i) => ({ id: String(i).padStart(5, '0') }));
  const table = { name: 'request_notes', key: ['id'] };
  for (const cap of [1000, 400]) {
    const supabase = fakeSupabase({ tables: { request_notes: rows }, cap });
    const read = await readTable(supabase, table);
    assert.equal(read.problem, '');
    assert.deepEqual(read.rows, rows);
    assert.equal(supabase.calls.pages, Math.ceil(2345 / cap));
  }
});

test('readTable recommence si la table change, puis le signale', async () => {
  const table = { name: 'request_notes', key: ['id'] };
  const tables = { request_notes: Array.from({ length: 30 }, (_, i) => ({ id: String(i).padStart(3, '0') })) };
  let removed = false;
  const once = fakeSupabase({ tables, onPage: (_, from) => { if (from && !removed) { removed = true; tables.request_notes.shift(); } } });
  const ok = await readTable(once, table, 10);
  assert.equal(ok.problem, '');
  assert.deepEqual(ok.rows, tables.request_notes);

  const always = fakeSupabase({ tables, onPage: (_, from) => { if (from) tables.request_notes.push({ id: `z${tables.request_notes.length}` }); } });
  assert.match((await readTable(always, table, 10)).problem, /a changé/);

  // Page vide alors que la base annonce des lignes : jamais pris pour la fin de la table
  assert.match((await readTable(fakeSupabase({ tables, cap: 0 }), table)).problem, /peuvent manquer/);
});

test('une table ou un fichier illisible est signalé partout, et le reste est sauvegardé', async () => {
  const data = sample();
  delete data.files[`${D1}/f1-Contrat.pdf`];
  data.files[`${D2}/b.txt`] = { text: 'b', listed: 50 };
  const { zip, book, problems, files } = await backup({ ...data, errors: { dossier_risks: 'permission denied' } });
  assert.equal(problems.length, 3);
  assert.match(problems[0], /Risques \(dossier_risks\) : lecture impossible \(permission denied\)/);
  assert.match(problems[1], /f1-Contrat\.pdf : fichier non récupéré/);
  assert.match(problems[2], /b\.txt : fichier incomplet \(octets reçus : 1, attendus : 50\)/);
  assert.equal(files, 3);

  assert.match(zip['LISEZ-MOI.txt'], /SAUVEGARDE INCOMPLÈTE \(3 problèmes\)/);
  for (const p of problems) assert.ok(zip['LISEZ-MOI.txt'].includes(p), p);
  assert.match(zip['LISEZ-MOI.txt'], /Nombre de fichiers : 3 sur 4/);
  assert.ok(zip['donnees/dossier_risks.INCOMPLET.json'] && !zip['donnees/dossier_risks.json']);
  assert.ok(zip['donnees/dossiers.json']);
  assert.ok(book['xl/worksheets/sheet1.xml'].includes('permission denied'));
  assert.ok(book['xl/worksheets/sheet13.xml'].includes('fichier non récupéré'));
});

test('une liste de fichiers refusée est signalée, et les documents connus sont pris quand même', async () => {
  const { zip, book, problems } = await backup({ ...sample(), listError: 'refusé' });
  assert.match(book['xl/worksheets/sheet1.xml'], /Fichiers des clients.*Incomplet.*liste impossible/);
  assert.equal(problems.filter((p) => /liste impossible \(refusé\)/.test(p)).length, 2);
  assert.equal(zip['fichiers/Cafe-de-l-Ile-11111111/f1-Contrat.pdf'], 'contrat');

  // Liste interrompue après la première page : les fichiers déjà vus sont gardés
  const cut = await backup({ ...sample(), listError: 'coupure', listFrom: 2 });
  assert.equal(cut.problems.length, 1);
  assert.equal(cut.zip['fichiers/Cafe-de-l-Ile-11111111/sans-fiche.txt'], 'seul');
});

test('un sous-dossier anormal est signalé au lieu de bloquer la sauvegarde', async () => {
  const data = sample();
  data.files[`${D2}/${'a/'.repeat(30)}fin.txt`] = 'x';
  const { problems, files } = await backup(data);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /sous-dossier anormal/);
  assert.equal(files, 4);
});

test('sans la table des dossiers, les lignes et les fichiers des clients restent dans l’archive', async () => {
  const { zip, book, problems } = await backup({ ...sample(), errors: { dossiers: 'coupure' } });
  assert.equal(problems.length, 1);
  assert.equal(zip['fichiers/Dossier-11111111-11111111/f1-Contrat.pdf'], 'contrat');
  assert.match(book['xl/worksheets/sheet7.xml'], /Dossier 11111111.*Tenir le registre/);
});

test('la session d’administrateur est vérifiée au début et à la fin', async () => {
  const supabase = fakeSupabase({ ...sample(), admin: () => false });
  await assert.rejects(createBackup(supabase, { now: NOW }), /session d’administrateur/);
  assert.equal(supabase.calls.pages, 0);

  let checks = 0;
  const { problems, zip } = await backup({ ...sample(), admin: () => (checks += 1) === 1 });
  assert.match(problems.join(), /a pris fin pendant la sauvegarde/);
  assert.match(zip['LISEZ-MOI.txt'], /INCOMPLÈTE/);
});

test('les noms de fichiers ne peuvent ni sortir du dossier du client ni s’écraser', async () => {
  const data = sample();
  data.tables.dossier_documents = [];
  data.files = { [`${D1}/../../evil.txt`]: '1', [`${D1}/é.txt`]: '2', [`${D1}/e.txt`]: '3', [`${D1}/E.txt`]: '4' };
  const { zip, files, problems } = await backup(data);
  assert.deepEqual(problems, []);
  assert.equal(files, 4);
  const names = Object.keys(zip).filter((n) => n.startsWith('fichiers/Cafe'));
  assert.equal(names.length, 4);
  assert.ok(names.every((n) => !n.includes('..')), names.join());
  assert.equal(new Set(names.map((n) => n.toLowerCase())).size, 4);
});

test('restaurer.sql protège les textes et vide les comptes disparus', () => {
  const tables = TABLES.map((t) => ({ ...t, rows: t.name === 'dossiers' ? [{ id: D1, company: "L'Île'); drop table x; --", client_id: 'c' }] : [] }));
  const sql = restoreSql(tables, NOW);
  assert.ok(sql.includes("L''Île''); drop table x; --"));
  assert.ok(sql.includes('insert into public.dossiers ("id", "company", "client_id")'));
  assert.ok(sql.includes('(select u.id from auth.users u where u.id = r."client_id")'));
  assert.ok(sql.includes('on conflict ("id") do nothing;'));
  assert.equal(sql.match(/disable trigger user/g).length, 1, 'une table vide n’est pas restaurée');
  assert.equal(sql.match(/enable trigger user/g).length, 1);
  assert.ok(sql.indexOf('begin;') < sql.indexOf('insert') && sql.trimEnd().endsWith('commit;'));
});

test('chaque table de la base est sauvegardée ou écartée volontairement, avec la bonne clé et dans le bon ordre', () => {
  const schema = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
  const created = [...schema.matchAll(/create table if not exists public\.(\w+) \(([\s\S]*?)\n\);/g)].map((m) => ({ name: m[1], body: m[2] }));
  const saved = TABLES.map((t) => t.name);
  assert.deepEqual(created.map((t) => t.name).sort(), [...saved, ...NOT_SAVED].sort());

  for (const t of TABLES) {
    const { body } = created.find((c) => c.name === t.name);
    const key = body.match(/^\s*primary key \(([^)]+)\)/m)?.[1].split(', ') || [body.match(/^\s*(\w+) uuid primary key/m)[1]];
    assert.deepEqual(t.key, key, t.name);
    assert.deepEqual(t.accounts || [], [...body.matchAll(/^\s*(\w+) .*references auth\.users/gm)].map((m) => m[1]), t.name);
    for (const [, cited] of body.matchAll(/references public\.(\w+)/g)) {
      assert.ok(saved.indexOf(cited) < saved.indexOf(t.name), `${cited} avant ${t.name}`);
    }
  }
  // Colonne ajoutée après la création de la table
  assert.ok(saved.indexOf('dossiers') < saved.indexOf('diagnostic_requests'));
});

test('backupStatus rappelle la sauvegarde au-delà de 7 jours, ou si elle était incomplète', () => {
  const ago = (days, problems = 0) => JSON.stringify({ date: new Date(NOW - days * 86400000).toISOString(), problems });
  assert.equal(backupStatus(null, NOW).due, true);
  assert.equal(backupStatus('illisible', NOW).due, true);
  assert.equal(backupStatus(ago(6.9), NOW).due, false);
  assert.match(backupStatus(ago(6.9), NOW).text, /12 décembre 2026/);
  assert.match(backupStatus(ago(7.1), NOW).reminder, /Plus de 7 jours/);
  assert.match(backupStatus(ago(1, 2), NOW).reminder, /Incomplète/);
});

test('zipParts date les fichiers et refuse ce que le format ne sait pas écrire', () => {
  const [local] = zipParts([{ name: 'a', data: new Uint8Array(1) }], NOW);
  const v = new DataView(local.buffer);
  assert.equal(v.getUint16(12, true), ((2026 - 1980) << 9) | (12 << 5) | 19);
  assert.equal(v.getUint16(10, true), (10 << 11) | (30 << 5));
  assert.throws(() => zipParts([{ name: 'a', data: null, size: 5e9, crc: 0 }]), /4 Go/);
  assert.throws(() => zipParts(Array(70000)), /65 000/);
});
