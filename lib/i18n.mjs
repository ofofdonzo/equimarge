// Langues du site et adresse de chaque page dans chaque langue.
// Le français garde ses adresses d'origine ; l'anglais est sous /en et l'espagnol sous /es.
// Les textes sont dans lib/texts/ (un fichier par langue ; espace client : lib/texts/espace/), les guides dans lib/guides.js.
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
  // Espace client : chaque adresse est protégée par middleware.js (liste `matcher` à tenir à jour)
  space: { fr: '/tableau-de-bord', en: '/en/dashboard', es: '/es/panel' },
  spaceRequests: { fr: '/tableau-de-bord/demandes', en: '/en/dashboard/requests', es: '/es/panel/solicitudes' },
  spaceDossier: { fr: '/tableau-de-bord/conformite', en: '/en/dashboard/compliance', es: '/es/panel/cumplimiento' },
  spaceAccount: { fr: '/tableau-de-bord/compte', en: '/en/dashboard/settings', es: '/es/panel/ajustes' },
};

// Pages de connexion : présentes dans les trois langues, mais tenues hors des moteurs de recherche
export const UNLISTED = ['login', 'newPassword'];
// Pages de l'espace client : réservées au client connecté, jamais proposées aux moteurs de recherche.
// Leurs textes sont dans lib/texts/espace/.
export const SPACE = ['space', 'spaceRequests', 'spaceDossier', 'spaceAccount'];

export const pathFor = (page, lang) => PAGES[page][lang];

// Adresses équivalentes annoncées aux moteurs de recherche (hreflang) ; x-default : la version à montrer
// aux visiteurs d'une autre langue.
export function languagesOf(page) {
  return { ...PAGES[page], 'x-default': PAGES[page][DEFAULT_LANG] };
}
export const alternatesFor = (page, lang) => ({ canonical: pathFor(page, lang), languages: languagesOf(page) });

// Langue portée par une adresse : celle de son préfixe (/en, /es), le français sinon
export function langOfPath(pathname) {
  const prefix = (pathname || '').split(/[/?#]/)[1];
  return prefix !== DEFAULT_LANG && isLang(prefix) ? prefix : DEFAULT_LANG;
}

// Poste de travail : en français seulement, le choix de la langue n'y est pas proposé
export const isAdminPath = (pathname) => /^\/admin(\/|$)/.test(pathname || '');
// Espaces réservés aux personnes connectées : le poste de travail, et l'espace client dans chaque langue
export const isPrivatePath = (pathname) =>
  isAdminPath(pathname) || Object.values(PAGES.space).some((p) => pathname === p || (pathname || '').startsWith(p + '/'));

// Même page dans une autre langue ; accueil de cette langue si la page n'y existe pas
export function translatePath(pathname, lang) {
  const page = Object.keys(PAGES).find((p) => Object.values(PAGES[p]).includes(pathname));
  return pathFor(page || 'home', lang);
}

// Remplace les {repères} d'un texte par leurs valeurs : fill('Bonjour {name}', { name: 'Léa' })
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (whole, key) => (key in values ? values[key] : whole));

// Accorde un texte avec un nombre : `forms` contient `one` (singulier) et `other` (pluriel), choisis selon les règles
// de la langue (0 est au singulier en français, au pluriel en anglais et en espagnol). {n} reçoit le nombre.
export function plural(forms, n, lang, values) {
  return fill(forms[new Intl.PluralRules(langInfo(lang).tag).select(n)] || forms.other, { n, ...values });
}
