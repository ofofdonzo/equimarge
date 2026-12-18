import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { HEADCOUNT_BANDS, PRESTATIONS, PRESTATION_UNSURE, SECTORS } from '../components/offers.js';
import { GUIDES, guideBySlug, slugOf } from '../lib/guides.js';
import { LANGS, PAGES, UNLISTED, alternatesFor, fill, isLang, isPrivatePath, translatePath } from '../lib/i18n.mjs';
import { TEXTS, formChoices, metadataFor, prestationsFor } from '../lib/texts/index.mjs';

const root = new URL('../', import.meta.url);
const CODES = LANGS.map((l) => l.code);
const TRANSLATED = CODES.filter((c) => c !== 'fr');

// Textes propres aux traductions : en français, ces listes sont dans components/offers.js
// et les pages légales sont écrites directement dans leur page.jsx.
const ONLY_TRANSLATED = ['legal', 'prestations', 'unsure', 'sectors', 'headcounts'];
// Textes dont la longueur ou le contenu change volontairement d'une langue à l'autre :
// les avantages de la page de connexion, et la mention « espace client en français », vide en français.
const FREE = ['login.benefits', 'login.language', 'assessment.language'];

// Forme d'un texte : liste des clés, longueur des listes et {repères} à remplacer, sans les mots eux-mêmes
function shape(value, path = '') {
  if (FREE.includes(path)) return [];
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
    const texts = Object.fromEntries(Object.entries(TEXTS[lang]).filter(([k]) => !ONLY_TRANSLATED.includes(k)));
    assert.deepEqual(shape(texts), shape(TEXTS.fr), `textes « ${lang} » différents du français`);
  }
});

test('aucun texte vide, sauf la mention réservée aux traductions', () => {
  for (const lang of CODES) {
    const empty = strings(TEXTS[lang]).filter(([path, text]) => !text.trim() && !(lang === 'fr' && FREE.includes(path)));
    assert.deepEqual(empty.map(([path]) => path), [], `texte vide en « ${lang} »`);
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

test('la session est lue sur la page Contact de chaque langue', () => {
  // Next.js veut cette liste écrite en toutes lettres dans middleware.js : elle doit suivre lib/i18n.mjs
  const matcher = readFileSync(new URL('middleware.js', root), 'utf8').match(/matcher: \[(.*)\]/)[1];
  for (const path of Object.values(PAGES.contact)) assert.ok(matcher.includes(`'${path}'`), `${path} manque dans le matcher`);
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
});

test('les espaces privés ne sont pas pris pour des pages publiques', () => {
  for (const path of ['/admin', '/admin/clients/1', '/tableau-de-bord', '/tableau-de-bord/compte']) assert.ok(isPrivatePath(path), path);
  for (const path of ['/', '/administration', '/en', '/es/contacto', undefined]) assert.ok(!isPrivatePath(path), String(path));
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

test('fill remplace les repères connus et laisse les autres', () => {
  assert.equal(fill('{a} et {b}', { a: 'un' }), 'un et {b}');
  assert.equal(fill('{n} %', { n: 0 }), '0 %');
  assert.equal(fill('{a}', { a: '$&' }), '$&');
});
