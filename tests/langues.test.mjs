import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { COMPLIANCE, HEADCOUNT_BANDS, MISSIONS, PRESTATIONS, PRESTATION_UNSURE, SECTORS, STATUSES } from '../components/offers.js';
import {
  ACTION_STATUSES, ANSWERS, DOMAINS, DOSSIER_STATUSES, INFO_STATUSES, LEGAL_BASES, PRIORITIES, QUESTIONS, RISK_STATUSES,
  actionTitle, domainLabel, fileSize, labelIn, questionIn, riskLevel, scoreLevel,
} from '../lib/conformite.mjs';
import { dossierSheets } from '../lib/classeurs.mjs';
import { GUIDES, guideBySlug, slugOf } from '../lib/guides.js';
import {
  LANGS, PAGES, SPACE, UNLISTED, alternatesFor, fill, isAdminPath, isLang, isPrivatePath, langOfPath, plural, translatePath,
} from '../lib/i18n.mjs';
import { SPACE_TEXTS, TEXTS, formChoices, metadataFor, prestationsFor, spaceMetadata } from '../lib/texts/index.mjs';

const root = new URL('../', import.meta.url);
const CODES = LANGS.map((l) => l.code);
const TRANSLATED = CODES.filter((c) => c !== 'fr');

// Textes propres aux traductions : en français, ces listes sont dans components/offers.js
// et les pages légales sont écrites directement dans leur page.jsx.
const ONLY_TRANSLATED = ['legal', 'prestations', 'unsure', 'sectors', 'headcounts'];
// De même dans l'espace client : ces textes sont en français dans lib/conformite.mjs.
const ONLY_TRANSLATED_SPACE = ['questions', 'labels'];
const without = (texts, keys) => Object.fromEntries(Object.entries(texts).filter(([k]) => !keys.includes(k)));

// Forme d'un texte : liste des clés, longueur des listes et {repères} à remplacer, sans les mots eux-mêmes
function shape(value, path = '') {
  if (typeof value === 'string') return [`${path} ${[...new Set(value.match(/\{\w+\}/g) || [])].sort().join(' ')}`.trim()];
  if (Array.isArray(value)) return [`${path}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${path}[${i}]`))];
  if (value && typeof value === 'object') return Object.keys(value).sort().flatMap((k) => shape(value[k], path ? `${path}.${k}` : k));
  return [`${path} ${typeof value}`];
}

function strings(value, path = '') {
  if (typeof value === 'string') return [[path, value]];
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  return [];
}

test('les textes ont les mêmes clés, listes et repères dans les trois langues', () => {
  for (const lang of TRANSLATED) {
    assert.deepEqual(shape(without(TEXTS[lang], ONLY_TRANSLATED)), shape(TEXTS.fr), `textes « ${lang} » différents du français`);
    const space = SPACE_TEXTS[lang];
    assert.deepEqual(
      shape({ ...space, dossier: without(space.dossier, ONLY_TRANSLATED_SPACE) }),
      shape(SPACE_TEXTS.fr),
      `espace client « ${lang} » différent du français`
    );
  }
});

test('aucun texte vide', () => {
  for (const lang of CODES) {
    const empty = strings({ site: TEXTS[lang], space: SPACE_TEXTS[lang] }).filter(([, text]) => !text.trim());
    assert.deepEqual(empty.map(([path]) => path), [], `texte vide en « ${lang} »`);
  }
});

test('les questions de l’auto-diagnostic sont toutes traduites', () => {
  for (const lang of TRANSLATED) {
    const { questions } = SPACE_TEXTS[lang].dossier;
    assert.deepEqual(Object.keys(questions).sort(), QUESTIONS.map((q) => q.key).sort(), `questions « ${lang} »`);
    for (const q of QUESTIONS) {
      const translated = questionIn(SPACE_TEXTS[lang].dossier, q);
      assert.deepEqual(Object.keys(questions[q.key]).sort(), ['action', 'text'], `${lang} ${q.key}`);
      assert.notEqual(translated.text, q.text, `${lang} ${q.key}.text`);
      assert.notEqual(translated.action, q.action, `${lang} ${q.key}.action`);
      // La clé et le domaine, enregistrés en base, ne changent pas
      assert.deepEqual([translated.key, translated.domain], [q.key, q.domain]);
    }
  }
  assert.deepEqual(questionIn(SPACE_TEXTS.fr.dossier, QUESTIONS[0]), QUESTIONS[0]);
});

test('chaque libellé enregistré ou calculé en français a sa traduction dans l’espace client', () => {
  const fixed = new Set([
    ...DOMAINS.map((d) => d.label), domainLabel('inconnu'), ...ANSWERS.map((a) => a.label),
    ...ACTION_STATUSES, ...PRIORITIES, ...RISK_STATUSES, ...LEGAL_BASES, ...DOSSIER_STATUSES, ...INFO_STATUSES,
    ...[null, 0, 0.5, 1].map((s) => scoreLevel(s).label), ...[1, 3, 5].map((n) => riskLevel(n, n).label),
    ...MISSIONS, ...PRESTATIONS.map((o) => o.topic), PRESTATION_UNSURE.topic, ...COMPLIANCE.map((c) => c.id),
  ]);
  for (const lang of TRANSLATED) {
    assert.deepEqual(Object.keys(SPACE_TEXTS[lang].dossier.labels).sort(), [...fixed].sort(), `libellés « ${lang} »`);
  }
  for (const lang of CODES) assert.deepEqual(Object.keys(SPACE_TEXTS[lang].requests.steps).sort(), [...STATUSES].sort());
  assert.equal(labelIn(SPACE_TEXTS.en.dossier, 'À fournir'), 'To provide');
  assert.equal(labelIn(SPACE_TEXTS.fr.dossier, 'À fournir'), 'À fournir');
  assert.equal(labelIn(SPACE_TEXTS.en.dossier, 'Texte libre'), 'Texte libre');
});

test('une action recommandée est traduite, une action réécrite reste telle quelle', () => {
  const [q] = QUESTIONS;
  const t = SPACE_TEXTS.en.dossier;
  assert.equal(actionTitle(t, { source: q.key, title: q.action }), t.questions[q.key].action);
  assert.equal(actionTitle(t, { source: q.key, title: 'Autre intitulé' }), 'Autre intitulé');
  assert.equal(actionTitle(t, { source: null, title: q.action }), q.action);
  assert.equal(actionTitle(SPACE_TEXTS.fr.dossier, { source: q.key, title: q.action }), q.action);
});

test('le classeur Excel du dossier a les mêmes feuilles et colonnes dans les trois langues', () => {
  const [q] = QUESTIONS;
  const data = {
    answers: { [q.key]: 'partiel' },
    actions: [{ title: q.action, source: q.key, domain: q.domain, owner: '', due_date: null, priority: 'Haute', status: 'À faire' }],
    records: [{ name: 'Paie', legal_basis: 'Contrat', sensitive: true }],
    risks: [{ title: 'Fuite', domain: q.domain, probability: 5, impact: 5, measure: '', status: 'Ouvert' }],
    infos: [{ title: 'Statuts', details: '', due_date: null, status: 'À fournir', response: '' }],
    documents: [{ name: 'a.pdf', kind: 'Livrable', size: 2048, created_at: '2026-01-05T10:00:00Z' }],
  };
  const layout = (sheets) => sheets.map((s) => [s.widths, s.rows.map((r) => r.length)]);
  const books = Object.fromEntries(CODES.map((lang) => [lang, dossierSheets(SPACE_TEXTS[lang].dossier, data, '2026-02-01')]));
  for (const lang of CODES) {
    assert.deepEqual(layout(books[lang]), layout(books.fr), lang);
    for (const s of books[lang]) {
      assert.equal(s.rows[0].length, s.widths.length, `${lang} ${s.name}`);
      // Excel refuse un nom de feuille de plus de 31 caractères ou contenant ces signes
      assert.match(s.name, /^[^\\/?*[\]:]{1,31}$/, `${lang} ${s.name}`);
    }
    assert.equal(new Set(books[lang].map((s) => s.name)).size, books[lang].length, lang);
  }
  assert.equal(books.en[2].rows[1][0], SPACE_TEXTS.en.dossier.questions[q.key].action);
  assert.equal(books.fr[2].rows[1][0], q.action);
});

test('chaque langue annonce la sienne et un mot de confirmation en majuscules', () => {
  for (const lang of CODES) {
    assert.equal(SPACE_TEXTS[lang].dossier.lang, lang);
    // La saisie est mise en majuscules avant d'être comparée
    assert.equal(SPACE_TEXTS[lang].deletion.word, SPACE_TEXTS[lang].deletion.word.toUpperCase());
  }
});

test('les offres, secteurs et effectifs sont tous traduits', () => {
  for (const lang of TRANSLATED) {
    const t = TEXTS[lang];
    assert.deepEqual(Object.keys(t.prestations).sort(), PRESTATIONS.map((o) => o.key).sort());
    for (const o of PRESTATIONS) {
      for (const k of ['name', 'price', 'short', 'who']) assert.ok(t.prestations[o.key][k], `${lang} ${o.key}.${k}`);
      assert.equal(t.prestations[o.key].includes.length, o.includes.length, `${lang} ${o.key}.includes`);
    }
    assert.equal(t.sectors.length, SECTORS.length, `secteurs « ${lang} »`);
    assert.equal(t.headcounts.length, HEADCOUNT_BANDS.length, `effectifs « ${lang} »`);
  }
});

test('le formulaire de devis enregistre les mêmes valeurs françaises dans toutes les langues', () => {
  const values = (lang) => Object.fromEntries(Object.entries(formChoices(lang)).map(([k, list]) => [k, list.map((c) => c.value)]));
  for (const lang of CODES) {
    assert.deepEqual(values(lang), {
      offers: [...PRESTATIONS.map((o) => o.topic), PRESTATION_UNSURE.topic],
      sectors: SECTORS,
      headcounts: HEADCOUNT_BANDS,
    });
    assert.deepEqual(prestationsFor(lang).map((o) => [o.key, o.tier, o.topic]), PRESTATIONS.map((o) => [o.key, o.tier, o.topic]));
  }
  // Le visiteur, lui, lit sa langue
  assert.equal(formChoices('en').offers[1].label, 'Outsourced DPO');
  assert.equal(formChoices('es').offers[1].label, 'DPO externo');
});

test('chaque adresse a sa page dans chaque langue', () => {
  const seen = new Set();
  for (const [page, paths] of Object.entries(PAGES)) {
    for (const lang of CODES) {
      const path = paths[lang];
      assert.ok(!seen.has(path), `adresse en double : ${path}`);
      seen.add(path);
      if (lang !== 'fr') assert.match(path, new RegExp(`^/${lang}(/|$)`));
      const folder = `app${lang === 'fr' ? '/(fr)' : ''}${path === '/' ? '' : path}`;
      const guide = GUIDES.find((g) => g.page === page);
      const file = guide ? folder.replace(/[^/]+$/, '[slug]') : folder;
      assert.ok(existsSync(new URL(`${file}/page.jsx`, root)), `${file}/page.jsx manque`);
    }
  }
  for (const folder of ['(fr)', 'en', 'es']) {
    for (const file of ['layout.jsx', 'not-found.jsx', '[...introuvable]/page.jsx', 'opengraph-image.png', 'opengraph-image.alt.txt']) {
      assert.ok(existsSync(new URL(`app/${folder}/${file}`, root)), `app/${folder}/${file} manque`);
    }
  }
});

test('la session est lue dans l’espace client et sur la page Contact de chaque langue', () => {
  // Next.js veut cette liste écrite en toutes lettres dans middleware.js : elle doit suivre lib/i18n.mjs
  const matcher = readFileSync(new URL('middleware.js', root), 'utf8').match(/matcher: \[(.*)\]/)[1];
  for (const path of Object.values(PAGES.contact)) assert.ok(matcher.includes(`'${path}'`), `${path} manque dans le matcher`);
  for (const path of ['/admin', ...Object.values(PAGES.space)]) assert.ok(matcher.includes(`'${path}/:path*'`), `${path} manque dans le matcher`);
  // Toutes les pages de l'espace client sont sous l'adresse protégée de leur langue
  for (const page of SPACE) for (const lang of CODES) assert.ok(`${PAGES[page][lang]}/`.startsWith(`${PAGES.space[lang]}/`), PAGES[page][lang]);
});

test('chaque guide existe dans les trois langues, avec les mêmes sections et sources', () => {
  for (const g of GUIDES) {
    assert.ok(PAGES[g.page], `adresse du guide ${g.page}`);
    for (const lang of CODES) {
      assert.equal(guideBySlug(slugOf(g, lang), lang), g);
      assert.equal(g[lang].sections.length, g.fr.sections.length, `sections « ${lang} »`);
      assert.deepEqual(g[lang].sections.map((s) => s.body.length), g.fr.sections.map((s) => s.body.length), `paragraphes « ${lang} »`);
      assert.equal(g[lang].sources.length, g.fr.sources.length, `sources « ${lang} »`);
    }
  }
  assert.equal(guideBySlug('dpo-obligatoire', 'en'), undefined, 'une adresse ne vaut que dans sa langue');
});

test('translatePath garde la page, ou revient à l’accueil de la langue', () => {
  assert.equal(translatePath('/offres', 'en'), '/en/services');
  assert.equal(translatePath('/en/guides/is-a-dpo-mandatory', 'es'), '/es/guias/dpo-obligatorio');
  assert.equal(translatePath('/es/contacto', 'fr'), '/contact');
  assert.equal(translatePath('/connexion/confirme', 'en'), '/en');
  assert.equal(translatePath('/', 'es'), '/es');
  assert.equal(translatePath('/tableau-de-bord/conformite', 'en'), '/en/dashboard/compliance');
  assert.equal(translatePath('/en/dashboard/settings', 'es'), '/es/panel/ajustes');
});

test('langOfPath lit la langue dans l’adresse', () => {
  for (const paths of Object.values(PAGES)) for (const lang of CODES) assert.equal(langOfPath(paths[lang]), lang, paths[lang]);
  assert.equal(langOfPath('/en?a=1'), 'en');
  for (const path of ['/admin', '/enquete', '/fr', '', undefined]) assert.equal(langOfPath(path), 'fr', String(path));
});

test('les espaces privés ne sont pas pris pour des pages publiques', () => {
  for (const path of ['/admin', '/admin/clients/1', ...SPACE.flatMap((page) => Object.values(PAGES[page])), '/en/dashboard/x']) assert.ok(isPrivatePath(path), path);
  for (const path of ['/', '/administration', '/en', '/es/contacto', '/en/dashboards', '/es/panelista', undefined]) assert.ok(!isPrivatePath(path), String(path));
  // Le choix de la langue est proposé dans l'espace client, pas dans le poste de travail
  for (const path of ['/admin', '/admin/clients/1']) assert.ok(isAdminPath(path), path);
  for (const path of ['/administration', '/tableau-de-bord', '/en/dashboard', undefined]) assert.ok(!isAdminPath(path), String(path));
});

test('seules les langues du site sont acceptées', () => {
  for (const lang of CODES) assert.ok(isLang(lang));
  for (const lang of ['de', '', null, undefined, '//pirate.example', 'fr/..']) assert.ok(!isLang(lang), String(lang));
});

test('référencement : adresses équivalentes pour les pages publiques, aucune pour la connexion', () => {
  assert.deepEqual(alternatesFor('offers', 'es'), {
    canonical: '/es/servicios',
    languages: { fr: '/offres', en: '/en/services', es: '/es/servicios', 'x-default': '/offres' },
  });
  for (const lang of CODES) {
    for (const page of UNLISTED) {
      const meta = metadataFor(page, lang);
      assert.equal(meta.robots.index, false);
      assert.equal(meta.alternates, undefined);
      assert.ok(meta.title && meta.description, `titre et description de ${page} en « ${lang} »`);
    }
  }
});

test('les pages de l’espace client ont un titre et restent hors des moteurs de recherche', () => {
  for (const lang of CODES) {
    for (const section of ['home', 'requests', 'dossierPage', 'account']) {
      const meta = spaceMetadata(section, lang);
      assert.match(meta.title, /\| Equimarge$/);
      assert.equal(meta.robots.index, false);
    }
  }
});

test('plural suit les règles de chaque langue', () => {
  const forms = { one: '{n} mot', other: '{n} mots sur {total}' };
  assert.equal(plural(forms, 0, 'fr'), '0 mot');
  assert.equal(plural(forms, 1, 'fr'), '1 mot');
  assert.equal(plural(forms, 2, 'fr', { total: 5 }), '2 mots sur 5');
  assert.equal(plural(forms, 0, 'en', { total: 5 }), '0 mots sur 5');
  assert.equal(plural(forms, 1, 'es'), '1 mot');
  // Grands nombres : le français et l'espagnol ont une forme de plus, rendue par le pluriel
  assert.equal(plural(forms, 1000000, 'es', { total: 5 }), '1000000 mots sur 5');
});

test('la taille des fichiers suit la langue', () => {
  assert.equal(fileSize(2048), '2 Ko');
  assert.equal(fileSize(2048, 'en'), '2 KB');
  assert.equal(fileSize(1.5 * 1024 * 1024, 'fr'), '1,5 Mo');
  assert.equal(fileSize(1.5 * 1024 * 1024, 'en'), '1.5 MB');
});

test('fill remplace les repères connus et laisse les autres', () => {
  assert.equal(fill('{a} et {b}', { a: 'un' }), 'un et {b}');
  assert.equal(fill('{n} %', { n: 0 }), '0 %');
  assert.equal(fill('{a}', { a: '$&' }), '$&');
});
