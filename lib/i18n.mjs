// Langues du site public et adresse de chaque page dans chaque langue.
// Le français garde ses adresses d'origine ; l'anglais est sous /en et l'espagnol sous /es.
// Les textes sont dans lib/texts/ (un fichier par langue), les guides dans lib/guides.js.
export const DEFAULT_LANG = 'fr';

// `locale` : balise de partage (Open Graph) ; `tag` : code de langue complet (dates, données structurées)
export const LANGS = [
  { code: 'fr', name: 'Français', locale: 'fr_FR', tag: 'fr-FR' },
  { code: 'en', name: 'English', locale: 'en_GB', tag: 'en-GB' },
  { code: 'es', name: 'Español', locale: 'es_ES', tag: 'es-ES' },
];

export const isLang = (code) => LANGS.some((l) => l.code === code);
export const langInfo = (code) => LANGS.find((l) => l.code === code) || LANGS[0];

// Une adresse ajoutée ici doit avoir son fichier page.jsx dans app/(fr), app/en et app/es (contrôlé par tests/langues.test.mjs).
export const PAGES = {
  home: { fr: '/', en: '/en', es: '/es' },
  offers: { fr: '/offres', en: '/en/services', es: '/es/servicios' },
  assessment: { fr: '/auto-diagnostic', en: '/en/self-assessment', es: '/es/autodiagnostico' },
  guides: { fr: '/guides', en: '/en/guides', es: '/es/guias' },
  guideDpo: { fr: '/guides/dpo-obligatoire', en: '/en/guides/is-a-dpo-mandatory', es: '/es/guias/dpo-obligatorio' },
  contact: { fr: '/contact', en: '/en/contact', es: '/es/contacto' },
  support: { fr: '/assistance', en: '/en/support', es: '/es/asistencia' },
  legalNotice: { fr: '/mentions-legales', en: '/en/legal-notice', es: '/es/aviso-legal' },
  terms: { fr: '/conditions-generales', en: '/en/terms', es: '/es/condiciones-generales' },
  privacy: { fr: '/confidentialite', en: '/en/privacy', es: '/es/privacidad' },
  login: { fr: '/connexion', en: '/en/sign-in', es: '/es/iniciar-sesion' },
  newPassword: { fr: '/connexion/nouveau-mot-de-passe', en: '/en/sign-in/new-password', es: '/es/iniciar-sesion/nueva-contrasena' },
};

// Pages de connexion : présentes dans les trois langues, mais tenues hors des moteurs de recherche
export const UNLISTED = ['login', 'newPassword'];

export const pathFor = (page, lang) => PAGES[page][lang];

// Adresses équivalentes annoncées aux moteurs de recherche (hreflang) ; x-default : la version à montrer
// aux visiteurs d'une autre langue.
export function languagesOf(page) {
  return { ...PAGES[page], 'x-default': PAGES[page][DEFAULT_LANG] };
}
export const alternatesFor = (page, lang) => ({ canonical: pathFor(page, lang), languages: languagesOf(page) });

// Espaces privés : en français seulement, le choix de la langue n'y est pas proposé
export const isPrivatePath = (pathname) => /^\/(tableau-de-bord|admin)(\/|$)/.test(pathname || '');

// Même page dans une autre langue ; accueil de cette langue si la page n'y existe pas
export function translatePath(pathname, lang) {
  const page = Object.keys(PAGES).find((p) => Object.values(PAGES[p]).includes(pathname));
  return pathFor(page || 'home', lang);
}

// Remplace les {repères} d'un texte par leurs valeurs : fill('Bonjour {name}', { name: 'Léa' })
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (whole, key) => (key in values ? values[key] : whole));
