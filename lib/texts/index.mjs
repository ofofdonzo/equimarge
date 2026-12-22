// Textes du site dans une langue. À lire côté serveur : les composants affichés dans le navigateur
// reçoivent seulement les textes dont ils ont besoin, dans la langue de la page.
import { PRESTATIONS, PRESTATION_UNSURE, SECTORS, HEADCOUNT_BANDS } from '../../components/offers.js';
import fr from './fr.mjs';
import en from './en.mjs';
import es from './es.mjs';
import spaceFr from './espace/fr.mjs';
import spaceEn from './espace/en.mjs';
import spaceEs from './espace/es.mjs';
import { UNLISTED, alternatesFor } from '../i18n.mjs';

export const TEXTS = { fr, en, es };
export const textsFor = (lang) => TEXTS[lang] || fr;

// Espace client (pages vues par un client connecté)
export const SPACE_TEXTS = { fr: spaceFr, en: spaceEn, es: spaceEs };
export const spaceTextsFor = (lang) => SPACE_TEXTS[lang] || spaceFr;
// Titre d'une page de l'espace client (`section` de lib/texts/espace), tenue hors des moteurs de recherche
export const spaceMetadata = (section, lang) => ({ title: spaceTextsFor(lang)[section].title, robots: { index: false } });

// Offres traduites. `key`, `tier` et `topic` ne changent pas d'une langue à l'autre.
export const prestationsFor = (lang) => PRESTATIONS.map((o) => ({ ...o, ...textsFor(lang).prestations?.[o.key] }));

// Choix du formulaire de devis : `value` est la valeur enregistrée en base, toujours en français (le poste de travail
// et les exports la lisent) ; `label` est le texte montré au visiteur.
export function formChoices(lang) {
  const t = textsFor(lang);
  return {
    offers: [
      ...prestationsFor(lang).map((o) => ({ key: o.key, value: o.topic, label: o.name })),
      { key: PRESTATION_UNSURE.key, value: PRESTATION_UNSURE.topic, label: t.unsure || PRESTATION_UNSURE.name },
    ],
    sectors: SECTORS.map((value, i) => ({ value, label: t.sectors?.[i] || value })),
    headcounts: HEADCOUNT_BANDS.map((value, i) => ({ value, label: t.headcounts?.[i] || value })),
  };
}

// Titre, description et adresses d'une page. Les pages de connexion ne sont pas proposées aux moteurs de recherche.
export function metadataFor(page, lang) {
  const t = textsFor(lang);
  const { title, description = t.site.description } = t[page];
  return { title, description, ...(UNLISTED.includes(page) ? { robots: { index: false } } : { alternates: alternatesFor(page, lang) }) };
}
