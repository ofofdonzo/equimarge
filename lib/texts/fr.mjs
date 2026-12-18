// Textes français du site public. Les trois fichiers fr, en et es ont la même structure
// (contrôlée par tests/langues.test.mjs) : une phrase ajoutée ici doit l'être aussi dans les deux autres.
// Les noms et le détail des offres sont dans components/offers.js (PRESTATIONS).
// {email}, {phone}… sont remplacés à l'affichage : gardez-les tels quels. \u00a0 est une espace insécable.
import { ADDRESS, CONTACT_PHONE } from '../contact.js';

const fr = {
  site: {
    title: 'Equimarge : mise en conformité RGPD et DPO externalisé pour les PME',
    description:
      'Equimarge réalise la mise en conformité RGPD des PME et assure la fonction de DPO externalisé. Également : conformité IA (AI Act) et anti-blanchiment. Dossier suivi en ligne, devis sous 48 h ouvrées.',
    quote: 'Demander un devis',
    phone: CONTACT_PHONE,
    address: ADDRESS,
  },

  nav: {
    label: 'Navigation principale',
    menu: 'Menu',
    close: 'Fermer',
    language: 'Langue',
    home: 'Accueil',
    offers: 'Offres',
    assessment: 'Auto-diagnostic gratuit',
    guides: 'Guides',
    contact: 'Contact',
  },

  auth: { signIn: 'Se connecter', signOut: 'Se déconnecter', space: 'Mon espace', workspace: 'Poste de travail' },

  theme: { light: 'Passer au thème clair', dark: 'Passer au thème nuit' },

  footer: {
    about: 'Mise en conformité RGPD, DPO externalisé, AI Act et anti-blanchiment pour les PME.',
    status: 'SASU en cours d’immatriculation · Siège : {address}',
    offers: 'Offres',
    resources: 'Ressources',
    who: 'Qui sommes-nous',
    support: 'Assistance',
    contact: 'Contact',
    legal: 'Informations légales',
    legalNotice: 'Mentions légales',
    terms: 'Conditions générales',
    privacy: 'Confidentialité',
  },

  home: {
    badge: 'Conformité des PME',
    title: 'Mise en conformité RGPD et DPO externalisé',
    lead: 'Equimarge met votre entreprise en conformité avec le RGPD, puis peut assurer la fonction de délégué à la protection des données (DPO). Nous intervenons aussi sur l’usage de l’intelligence artificielle et sur l’anti-blanchiment. Vos documents et l’avancement de la mission sont dans un dossier en ligne.',
    assessment: 'Faire l’auto-diagnostic gratuit',
    trust: ['Devis sous 48\u00a0h ouvrées', 'Un seul interlocuteur', 'Dossier suivi en ligne'],
    // Exemple de dossier client, tel que le client le voit dans son espace
    preview: {
      head: 'Exemple de dossier client, tel qu’il apparaît dans votre espace',
      tracked: 'Domaines suivis',
      compliant: 'Conformes',
      compliantCount: '1 sur 3',
      progress: 'Avancement',
      percent: '{n}\u00a0%',
      rows: ['RGPD', 'Anti-blanchiment', 'Intelligence artificielle'],
      states: { ok: 'Conforme', warn: 'En cours', bad: 'À traiter' },
      plan: 'Suivi de la mission',
      planRows: [
        ['Informations à fournir', '1 demande'],
        ['Registre des traitements', 'Livré'],
        ['Procédure de réponse aux droits', 'En cours'],
      ],
    },
    offersTitle: 'Nos offres',
    offersLead: 'Un forfait pour se mettre en conformité, un abonnement pour le rester.',
    offerDetail: 'Le détail de l’offre',
    rulesTitle: 'Ce que la loi impose',
    rulesLead: 'Les repères essentiels, tirés des textes officiels.',
    // Ce que les textes imposent, avec leur source officielle. Chiffres et articles vérifiés sur les textes.
    rules: [
      {
        figure: '4 %',
        title: 'du chiffre d’affaires mondial',
        text: 'C’est le plafond des amendes du RGPD, ou 20 millions d’euros si ce montant est plus élevé (article 83).',
        source: { label: 'RGPD sur EUR-Lex', href: 'https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32016R0679' },
      },
      {
        figure: '72 h',
        title: 'pour notifier une fuite',
        text: 'Une violation de données qui présente un risque pour les personnes doit être notifiée à la CNIL dans les 72 heures (article 33).',
        source: { label: 'CNIL : notifier une violation', href: 'https://www.cnil.fr/fr/notifier-une-violation-de-donnees-personnelles' },
      },
      {
        figure: 'Art. 37',
        title: 'DPO obligatoire',
        text: 'Pour les organismes publics et les entreprises qui suivent des personnes ou traitent des données sensibles à grande échelle.',
        source: { label: 'CNIL : désigner un DPO', href: 'https://www.cnil.fr/fr/designation-dpo' },
      },
      {
        figure: 'Art. 4',
        title: 'maîtrise de l’IA',
        text: 'Les entreprises qui utilisent des outils d’IA doivent prendre des mesures pour en développer la maîtrise par leurs équipes. Aucun niveau précis n’est exigé (règlement sur l’IA, modifié en juillet 2026).',
        source: { label: 'Règlement (UE) 2026/1744 sur EUR-Lex', href: 'https://eur-lex.europa.eu/eli/reg/2026/1744/oj?locale=fr' },
      },
    ],
    stepsTitle: 'Comment se passe une mission',
    steps: [
      { title: 'Premier échange', text: 'Par téléphone ou en visio, nous faisons le point sur votre activité, vos données et vos obligations.' },
      { title: 'Devis', text: 'Vous recevez un devis sous 48 h ouvrées : un forfait pour la mise en conformité, un abonnement pour le DPO externalisé.' },
      { title: 'État des lieux et documents', text: 'Vous répondez à nos questions et déposez vos pièces dans votre dossier en ligne. Nous rédigeons le registre, les procédures et le plan d’action.' },
      { title: 'Suivi', text: 'Avec l’abonnement DPO, nous tenons votre conformité à jour et traitons les demandes et les incidents au fil de l’année.' },
    ],
    aboutTitle: 'Qui réalise votre mission',
    about: [
      'Equimarge est dirigée par Ousmane Donzo, formé au droit, à l’audit et à la gestion des risques. Il est votre interlocuteur du premier échange à la livraison des documents.',
      'Nos missions relèvent de l’audit et de l’accompagnement. Elles ne constituent pas des consultations juridiques : quand une question demande l’avis d’un avocat, nous vous le disons.',
    ],
    aboutContact: 'Pour un premier échange, écrivez à {email} ou appelez le {phone}.',
    faqTitle: 'Questions fréquentes',
    // Affichées sur la page et lues par les moteurs de recherche (FAQPage)
    faq: [
      {
        q: 'Mon entreprise doit-elle désigner un DPO ?',
        a: 'Oui si c’est un organisme public, ou si son activité principale la conduit à suivre des personnes de façon régulière et systématique à grande échelle, ou à traiter à grande échelle des données sensibles (article 37 du RGPD). Sinon, la désignation est facultative, mais le RGPD s’applique quand même : registre des traitements, information des personnes, sécurité des données.',
      },
      {
        q: 'Quelle différence entre la mise en conformité et le DPO externalisé ?',
        a: 'La mise en conformité est un forfait : état des lieux, registre, procédures et plan d’action. Le DPO externalisé est un abonnement : Equimarge est désignée auprès de la CNIL et tient votre conformité à jour toute l’année, demandes des personnes et incidents compris.',
      },
      {
        q: 'Combien coûte une mission ?',
        a: 'Le prix dépend du nombre de traitements, de sites et de salariés concernés. Après un premier échange, vous recevez un devis écrit sous 48 heures ouvrées. La demande ne vous engage pas.',
      },
      {
        q: 'Êtes-vous avocats ?',
        a: 'Non. Nos missions relèvent de l’audit et de l’accompagnement : elles ne constituent pas des consultations juridiques. Quand une question demande l’avis d’un avocat, nous vous le disons.',
      },
      {
        q: 'Où sont conservés mes documents ?',
        a: 'Dans votre dossier en ligne, sur des serveurs situés dans l’Union européenne. Seuls vous et Equimarge y avez accès, par des liens temporaires.',
      },
    ],
    ctaText: 'Décrivez votre situation en quelques lignes. Nous répondons sous 48\u00a0h ouvrées, sans engagement.',
  },

  offers: {
    title: 'Offres RGPD, DPO externalisé, IA, anti-blanchiment | Equimarge',
    description:
      'Forfait de mise en conformité RGPD, abonnement DPO externalisé, conformité IA (AI Act) et dispositif anti-blanchiment pour les PME. Ce que comprend chaque offre et à qui elle s’adresse. Sur devis.',
    heading: 'Offres',
    lead: 'La mise en conformité RGPD se fait au forfait. Le DPO externalisé est un abonnement mensuel, souvent pris à la suite du forfait. La conformité IA et l’anti-blanchiment se traitent seuls ou avec le RGPD.',
    tiers: { principale: 'Offre principale', suivi: 'Suivi', secondaire: 'Autre offre' },
    who: 'Pour qui :',
    includes: 'Ce que comprend l’offre',
    pricingTitle: 'Comment le prix est fixé',
    pricingLead: 'Chaque devis part de votre situation. Nous tenons compte de :',
    pricing: [
      'Le nombre de salariés et de sites',
      'Le nombre de traitements de données et leur sensibilité (santé, données bancaires, mineurs…)',
      'Ce qui existe déjà : registre, mentions, procédures',
      'Pour le DPO : le volume prévisible de demandes et de nouveaux projets',
    ],
    pricingNote:
      'Le devis est gratuit et ne vous engage pas. Si vous ne savez pas quelle offre vous concerne, commencez par l’{assessment} ou décrivez votre situation dans le formulaire.',
    pricingLink: 'auto-diagnostic gratuit',
    noticeTitle: 'À savoir :',
    notice:
      'nos missions relèvent de l’audit et de l’accompagnement opérationnel. Elles ne constituent pas des consultations juridiques et n’incluent pas la rédaction de contrats. Quand une question demande l’avis d’un avocat, nous vous orientons vers un professionnel du droit.',
    ctaText: 'Nous répondons sous 48\u00a0h ouvrées.',
  },

  contact: {
    title: 'Contact et demande de devis | Equimarge',
    description:
      'Demandez un devis pour la mise en conformité RGPD, le DPO externalisé, la conformité IA ou l’anti-blanchiment. Réponse sous 48 h ouvrées, par e-mail ou par téléphone.',
    heading: 'Contact',
    lead: 'Pour un devis, remplissez le formulaire ci-dessous. Nous répondons sous 48\u00a0h ouvrées. La demande ne vous engage pas.',
    email: 'E-mail',
    phone: 'Téléphone',
    address: 'Adresse',
    formTitle: 'Demande de devis',
  },

  // Formulaire de demande de devis. Les choix enregistrés (offres, secteur, effectif) restent en français en base.
  form: {
    needTitle: 'Votre besoin',
    needNote: 'Plusieurs choix possibles.',
    companyTitle: 'Votre entreprise',
    company: 'Raison sociale *',
    siren: 'SIREN',
    sirenHint: '9 chiffres',
    sector: 'Secteur',
    headcount: 'Nombre de salariés',
    choose: 'Choisir',
    contactTitle: 'Contact',
    name: 'Nom et prénom *',
    email: 'E-mail professionnel *',
    phone: 'Téléphone',
    availability: 'Disponibilités',
    availabilityHint: 'ex. mardi matin',
    message: 'Votre situation',
    messageHint: 'ex. Nous avons deux sites, une boutique en ligne et aucun registre des traitements.',
    callback: 'Je préfère être rappelé par téléphone. Indiquez votre numéro et vos disponibilités ci-dessus.',
    trap: 'Ne pas remplir',
    consent:
      "J'accepte que mes données soient utilisées par Equimarge pour traiter ma demande. Elles ne sont ni cédées ni utilisées à d'autres fins (voir la {privacy}). *",
    consentLink: 'politique de confidentialité',
    sending: 'Envoi…',
    send: 'Envoyer la demande',
    required: '* champs obligatoires',
    missing: 'Il manque {list}.',
    miss: {
      topic: 'au moins une offre',
      company: 'la raison sociale',
      siren: 'un SIREN à 9 chiffres (ou laissez le champ vide)',
      name: 'votre nom',
      email: 'un e-mail valide',
      phone: 'un numéro de téléphone pour le rappel',
      consent: "votre accord sur l'utilisation des données",
    },
    tooMany: 'Plusieurs demandes ont déjà été envoyées récemment. Réessayez dans une heure, ou écrivez à {email}.',
    failed: "L'envoi a échoué. Réessayez, ou écrivez directement à {email}.",
    doneTitle: 'Demande envoyée',
    done: 'Votre demande pour {company} ({offers}) est enregistrée.',
    doneCall: 'Nous vous rappelons au {phone} sous 48\u00a0h ouvrées.',
    doneMail: 'Nous vous écrivons à {email} sous 48\u00a0h ouvrées.',
    follow: 'Vous suivez son avancement dans votre espace.',
    followLink: 'Voir mes demandes',
  },

  assessment: {
    title: 'Auto-diagnostic de conformité gratuit | Equimarge',
    description:
      'Un questionnaire en ligne pour mesurer où en est votre entreprise sur le RGPD, l’IA, l’anti-blanchiment et vos autres obligations. Score par domaine et liste des actions à mener. Gratuit.',
    heading: 'Auto-diagnostic gratuit',
    lead: '{count} questions pour savoir où en est votre entreprise. Le questionnaire se remplit en ligne, dans votre espace client. Il est gratuit et ne vous engage à rien.',
    // Vide en français : l'espace client est dans cette langue
    language: '',
    start: 'Commencer l’auto-diagnostic',
    account: 'J’ai déjà un compte',
    stepsTitle: 'Comment ça marche',
    steps: [
      { title: 'Créez votre espace', text: 'Une adresse e-mail et un mot de passe suffisent. Vous confirmez l’adresse par le lien reçu.' },
      { title: 'Répondez aux questions', text: 'Oui, en partie, non ou non concerné. Vos réponses sont enregistrées : vous pouvez vous arrêter et reprendre plus tard.' },
      { title: 'Lisez le résultat', text: 'Un score par domaine et, pour chaque réponse « non » ou « en partie », l’action à mener.' },
    ],
    domainsTitle: 'Les domaines couverts',
    domainsLead: 'Répondez « non concerné » quand une question ne s’applique pas à votre activité : elle ne compte pas dans le score.',
    domain: '{name} ({count} questions)',
    domains: {
      rgpd: 'RGPD et DPO',
      ia: 'Intelligence artificielle',
      lcbft: 'Anti-blanchiment',
      sapin: 'Anticorruption',
      procedures: 'Procédures internes',
      social: 'Droit social',
    },
    resultTitle: 'Ce que vous en faites',
    result:
      'Le résultat reste dans votre espace. Vous pouvez mener les actions vous-même, ou nous demander un devis pour qu’Equimarge les réalise. Si vous faites la demande de devis depuis votre compte, la mission reprend votre dossier et vos réponses.',
    resultNote: 'L’auto-diagnostic donne une première mesure. Il ne remplace pas l’état des lieux mené pendant une mission.',
    ctaTitle: 'Commencer',
    ctaText: 'Créez votre espace et répondez aux premières questions.',
  },

  guides: {
    title: 'Guides conformité : RGPD et DPO | Equimarge',
    description: 'Des guides pratiques sur le RGPD et le délégué à la protection des données, avec les sources officielles.',
    heading: 'Guides',
    lead: 'Ce que les textes imposent, expliqué pour un dirigeant de PME. Chaque guide cite ses sources officielles.',
    sources: 'Sources',
    updated: 'Mis à jour le {date}. Ce guide donne une information générale. Il ne remplace pas l’analyse de votre situation.',
    ctaTitle: 'Faire le point sur votre situation',
    ctaText: 'Nous répondons à toute demande de devis sous 48\u00a0h ouvrées.',
  },

  login: {
    title: 'Connexion | Equimarge',
    description:
      'Connectez-vous à votre espace Equimarge, ou créez-le gratuitement, pour suivre votre auto-diagnostic, vos demandes de devis et votre dossier de conformité.',
    signUpEyebrow: 'Inscription gratuite',
    signInEyebrow: 'Connexion',
    signUpHeading: 'Créer votre espace',
    signInHeading: 'Accéder à votre espace',
    lead: 'Votre dossier de conformité et votre suivi de marge, au même endroit.',
    // Vide en français : l'espace client est dans cette langue
    language: '',
    // `icon` : voir ICONS dans components/LoginForm.jsx
    benefits: [
      { icon: 'shield', title: 'Votre dossier de conformité', text: 'Auto-diagnostic gratuit, puis demandes d’informations, documents et livrables de votre mission.' },
      { icon: 'chart', title: 'La marge de chaque produit', text: 'Taux de marque, marge par ligne, alertes et seuil de rentabilité.' },
      { icon: 'lock', title: 'Des données protégées', text: "Hébergées dans l'Union européenne, ni vendues ni cédées." },
      { icon: 'check', title: 'Gratuit', text: 'Sans logiciel à installer.' },
    ],
    access: "Type d'accès",
    signIn: 'Se connecter',
    signUp: 'Créer un espace',
    email: 'E-mail professionnel',
    password: 'Mot de passe (8 caractères minimum)',
    forgot: 'Mot de passe oublié ?',
    wait: 'Un instant…',
    create: 'Créer mon espace',
    agree: 'Espace réservé aux professionnels. En le créant, vous acceptez les {terms}. Vos données sont traitées selon la {privacy}.',
    agreeTerms: 'conditions générales',
    agreePrivacy: 'politique de confidentialité',
    linkExpired: 'Ce lien de confirmation a expiré ou a déjà été utilisé. Connectez-vous, ou créez à nouveau votre espace pour recevoir un nouveau lien.',
    shortPassword: 'Le mot de passe doit contenir au moins 8 caractères.',
    emailFirst: 'Saisissez d’abord votre e-mail ci-dessus.',
    tooMany: 'Trop de demandes. Réessayez dans quelques minutes.',
    created: 'Compte créé. Ouvrez le lien de confirmation envoyé à {email} pour accéder à votre espace.',
    resetSent: 'Si un compte existe pour {email}, un lien pour choisir un nouveau mot de passe vient de lui être envoyé.',
    // Messages de Supabase, traduits
    errors: {
      'Invalid login credentials': 'E-mail ou mot de passe incorrect.',
      'Email not confirmed': "Votre e-mail n'est pas encore confirmé. Cliquez sur le lien reçu par e-mail.",
      'User already registered': 'Un compte existe déjà avec cet e-mail. Connectez-vous.',
    },
  },

  newPassword: {
    title: 'Nouveau mot de passe | Equimarge',
    heading: 'Nouveau mot de passe',
    password: 'Nouveau mot de passe (8 caractères minimum)',
    confirm: 'Confirmez le mot de passe',
    save: 'Enregistrer',
    wait: 'Un instant…',
    short: 'Le mot de passe doit contenir au moins 8 caractères.',
    different: 'Les deux mots de passe ne sont pas identiques.',
    same: 'Choisissez un mot de passe différent de l’ancien.',
    weak: 'Ce mot de passe est trop faible ou connu des pirates : choisissez-en un autre.',
    failed: 'Le mot de passe n’a pas pu être changé. Recommencez depuis la page de connexion.',
    expiredTitle: 'Lien expiré',
    expired: 'Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau depuis la page de connexion.',
    back: 'Revenir à la connexion',
  },

  notFound: {
    title: 'Page introuvable | Equimarge',
    heading: 'Page introuvable',
    lead: "La page que vous cherchez n'existe pas ou a été déplacée. Vérifiez l'adresse, ou repartez de l'un de ces liens.",
    home: "Retour à l'accueil",
    offers: 'RGPD, DPO externalisé, AI Act, anti-blanchiment',
    assessment: 'Où en est votre entreprise',
    broken: 'Un lien cassé sur notre site ? Signalez-le à {email}.',
  },
};

export default fr;
