// Textes français de l'espace client (pages vues par un client connecté). Les trois fichiers fr, en et es ont la même
// structure (contrôlée par tests/langues.test.mjs) : une phrase ajoutée ici doit l'être aussi dans les deux autres.
// Les questions de l'auto-diagnostic, les domaines, les statuts et les bases légales sont en français dans
// lib/conformite.mjs ; ils sont traduits dans en.mjs et es.mjs (`dossier.questions` et `dossier.labels`).
// Les textes réservés au poste de travail et à l'application iPhone restent écrits en français dans leurs composants.
// {n}, {date}… sont remplacés à l'affichage : gardez-les tels quels. \u00a0 est une espace insécable.
// Pluriels : `one` et `other`, choisis selon les règles de la langue (en français, 0 et 1 sont au singulier).

const fr = {
  // Onglets de l'espace (components/SpaceNav.jsx)
  nav: {
    label: 'Mon espace',
    home: 'Accueil',
    requests: 'Mes demandes',
    dossier: 'Mon dossier',
    account: 'Mon compte',
    workspace: 'Poste de travail',
  },

  // Accueil de l'espace : ce que le client doit faire maintenant
  home: {
    title: 'Mon espace | Equimarge',
    eyebrow: 'Mon espace',
    heading: 'À faire maintenant',
    late: 'Attendue depuis le {date}',
    due: 'À fournir avant le {date}',
    question: 'Question d’Equimarge',
    reply: 'Répondre',
    messages: { one: 'Un nouveau message d’Equimarge', other: '{n} nouveaux messages d’Equimarge' },
    messagesText: 'Dans la messagerie de votre dossier',
    read: 'Lire',
    quotes: { one: 'Un devis à examiner', other: '{n} devis à examiner' },
    quotesText: 'Envoyé par e-mail. Répondez-nous pour lancer la mission.',
    see: 'Voir',
    finish: 'Terminer votre auto-diagnostic',
    start: 'Faire votre auto-diagnostic',
    answered: { one: '{n} réponse sur {total}', other: '{n} réponses sur {total}' },
    duration: '{total} questions, environ 10 minutes',
    continue: 'Continuer',
    begin: 'Commencer',
    quote: 'Demander un devis',
    quoteText: 'Votre auto-diagnostic est terminé. Equimarge peut réaliser les actions recommandées.',
    ask: 'Demander',
    nothing: 'Rien à faire pour le moment. Quand Equimarge vous posera une question ou déposera un livrable, vous le verrez ici.',
    dossier: 'Mon dossier',
    mission: 'Mission en cours',
    noMission: 'Pas encore de mission. Votre auto-diagnostic est enregistré dans votre dossier.',
    deliverables: 'Derniers livrables',
    allDeliverables: 'Tous les livrables',
    open: 'Ouvrir mon dossier',
    requests: 'Mes demandes',
    sent: { one: '{n} demande envoyée', other: '{n} demandes envoyées' },
    pending: ', dont {n} en cours d’étude',
    noRequest: 'Aucune demande de devis pour le moment.',
    follow: 'Voir l’état de mes demandes',
    contactTitle: 'Votre interlocuteur',
    contact: 'Ousmane Donzo suit votre dossier du premier échange à la livraison des documents.',
    contactMission: ' Pendant la mission, le plus simple est la messagerie de votre dossier.',
    write: 'Écrire dans mon dossier',
  },

  // Suivi des demandes de devis
  requests: {
    title: 'Mes demandes | Equimarge',
    eyebrow: 'Mon espace',
    heading: 'Mes demandes',
    lead: 'Chaque demande envoyée à Equimarge depuis votre compte apparaît ici, avec son état d’avancement.',
    failed: 'Vos demandes n’ont pas pu être chargées. Rechargez la page.',
    follow: 'Suivi',
    // Étape du traitement, d'après le statut enregistré (en français) par le poste de travail
    steps: {
      Nouvelle: { label: 'Reçue', text: 'Nous vous répondons sous 48 h ouvrées.' },
      Contactée: { label: 'En cours d’étude', text: 'Nous avons pris contact avec vous.' },
      'Devis envoyé': { label: 'Devis envoyé', text: 'Le devis vous a été envoyé par e-mail.' },
      Gagnée: { label: 'Acceptée', text: 'La mission est lancée.' },
      Perdue: { label: 'Classée', text: 'Cette demande est close.' },
    },
    compliance: 'Devis de mise en conformité',
    automation: 'Devis d’automatisation',
    open: 'Ouvrir mon dossier',
    none: 'Vous n’avez pas encore envoyé de demande. Choisissez ci-dessous ce dont vous avez besoin.',
    newTitle: 'Faire une nouvelle demande',
    quote: 'Demande de devis',
    quoteText: 'Mise en conformité RGPD, DPO externalisé, conformité IA, anti-blanchiment.',
  },

  // Mon compte
  account: {
    title: 'Mon compte | Equimarge',
    eyebrow: 'Mon espace',
    heading: 'Mon compte',
    signInTitle: 'Connexion',
    signedIn: 'Connecté avec {email}',
    signOut: 'Se déconnecter',
    privacy: 'Politique de confidentialité',
    deleteTitle: 'Supprimer mon compte',
    admin: 'Le compte administrateur d’Equimarge ne se supprime pas depuis cette page.',
    delete: 'Supprimer mon compte…',
    confirm: 'Pour confirmer, écrivez {word}',
    deleting: 'Suppression…',
    deleteNow: 'Supprimer définitivement',
    cancel: 'Annuler',
    // Réponses de l'adresse /api/compte, selon leur code
    errors: {
      401: 'Connexion requise',
      409: 'Le compte administrateur ne se supprime pas depuis cet écran.',
      503: 'Suppression indisponible pour le moment. Écrivez à {email}.',
      other: 'Suppression impossible pour le moment. Réessayez.',
      network: 'Suppression impossible : vérifiez votre connexion et réessayez.',
    },
  },

  // Ce que la suppression du compte efface et conserve (components/DeletionNotice.jsx, aussi dans l'application)
  deletion: {
    word: 'SUPPRIMER',
    erased: 'Effacés immédiatement : votre compte et vos identifiants, vos appareils abonnés aux notifications et votre auto-diagnostic.',
    kept: 'Si une mission a été réalisée, son dossier (demandes, documents, messages, livrables) est détaché de votre compte et conservé par Equimarge le temps des obligations contractuelles et comptables. Vous pouvez en demander l’effacement à {email}.',
  },

  // Page du dossier (en-tête au-dessus des onglets)
  dossierPage: {
    title: 'Mon dossier | Equimarge',
    failed:
      'Votre dossier n’a pas pu être ouvert. Si vous êtes l’administrateur : relancez le fichier supabase/schema.sql dans Supabase (SQL Editor), puis rechargez la page.',
    eyebrow: 'Mon dossier',
    assessment: 'Auto-diagnostic gratuit',
    heading: 'Mon dossier',
    headingCompany: 'Mon dossier : {company}',
    assessmentHeading: 'Évaluez votre conformité',
    lead: 'Répondez aux questions d’Equimarge, déposez les documents demandés, téléchargez vos livrables et échangez par message.',
    leadOffer: '{offer}. Répondez aux questions d’Equimarge, déposez les documents demandés, téléchargez vos livrables et échangez par message.',
    assessmentLead: 'Répondez aux questions domaine par domaine pour obtenir votre score. Equimarge peut ensuite réaliser la mise en conformité pour vous.',
  },

  // Dossier (Workspace et ses onglets) : textes envoyés au navigateur et à l'application iPhone
  dossier: {
    // Langue de ces textes : dates, nombres et pluriels
    lang: 'fr',
    percent: '{n}\u00a0%',
    tabs: { infos: 'Questions', documents: 'Documents à déposer', livrables: 'Livrables', messages: 'Messages' },
    tools: 'Outils du dossier',
    saved: 'Enregistré',
    saving: 'Enregistrement…',
    saveFailed: "Échec de l'enregistrement. Vérifiez votre connexion.",
    rowLimit: 'Limite de lignes atteinte pour ce dossier.',
    replyFailed: 'Réponse non envoyée. Réessayez.',
    tooHeavy: 'Fichier trop lourd : 10 Mo au plus.',
    uploadFailed: 'Document non envoyé : vérifiez son format (PDF, Word, Excel, image, texte).',
    saveDocFailed: 'Document non enregistré. Réessayez.',
    downloadFailed: 'Téléchargement impossible : {error}',
    messageErrors: {
      trop_de_messages: 'Trop de messages en peu de temps : réessayez dans une heure.',
      acces_refuse: 'La messagerie n’est pas encore ouverte pour ce dossier.',
      limite_de_lignes: 'Ce dossier a atteint le nombre maximal de messages.',
      other: 'Message non envoyé. Vérifiez votre connexion et réessayez.',
    },
    setupMissing:
      'Les tables des dossiers n’existent pas encore dans la base : relancez le fichier supabase/schema.sql dans Supabase (SQL Editor), puis rechargez la page.',
    // Client sans mission : le questionnaire guidé
    offerTitle: 'Confiez votre mise en conformité à Equimarge',
    offerText: 'Vous nous transmettez les informations, nous réalisons registre, procédures et plan d’action, et vous suivez l’avancement ici.',
    offerButton: 'Demander un devis',
    disclaimer: 'Cet auto-diagnostic donne des repères d’organisation ; il ne constitue pas une consultation juridique.',
    yourAssessment: 'Votre auto-diagnostic',
    score: 'Votre score',
    duration: 'Environ 10 minutes, 6 domaines',
    answered: { one: '{n} réponse sur {total}', other: '{n} réponses sur {total}' },

    questionnaire: {
      note: 'Répondez « Non concerné » quand une question ne s’applique pas : elle ne compte pas dans le score. Cliquez à nouveau sur une réponse pour l’effacer.',
      visible: ' Vos réponses sont visibles par Equimarge pour préparer votre accompagnement.',
      questions: '{total} questions',
      progress: '{answered} / {total} réponses, {score}',
      action: 'Action recommandée : {action}',
      inPlan: 'Dans le plan d’action',
    },

    infos: {
      title: 'Questions d’Equimarge',
      pending: '{n} à fournir',
      note: 'Ce dont Equimarge a besoin pour avancer sur votre dossier. Répondez directement et joignez vos documents.',
      empty: 'Aucune demande en attente pour le moment.',
      untitled: 'Demande sans titre',
      before: 'Avant le {date}',
      late: 'En retard',
      answer: 'Votre réponse',
      update: 'Mettre à jour ma réponse',
      send: 'Envoyer ma réponse',
      attach: 'Joindre un document',
    },

    documents: {
      deliverables: 'Livrables d’Equimarge',
      noDeliverable: 'Vos livrables apparaîtront ici dès qu’ils seront prêts.',
      yours: 'Vos documents transmis',
      noDocument: 'Aucun document transmis.',
      headingDeliverables: 'Livrables',
      headingUpload: 'Documents à déposer',
      heading: 'Documents',
      upload: 'Transmettre un document',
      deliverablesNote: 'Les documents préparés par Equimarge pour votre entreprise. Cliquez pour les télécharger.',
      uploadNote: 'Déposez ici les pièces demandées par Equimarge. ',
      formats:
        'PDF, Word, Excel, images ou texte, 10 Mo au plus par fichier. Les documents sont conservés dans un espace privé : seuls vous et Equimarge y avez accès. Ne transmettez que ce qui est nécessaire à la mission.',
      download: 'Télécharger {name}',
    },

    messages: {
      title: 'Messages',
      note: 'Écrivez à votre consultant Equimarge. Réponse en général sous 24 heures ouvrées.',
      thread: 'Fil des messages',
      empty: 'Aucun message pour le moment.',
      you: 'Vous',
      read: ', lu',
      label: 'Votre message',
      placeholder: 'Écrire à Equimarge…',
      sending: 'Envoi…',
      send: 'Envoyer',
      closed: 'La messagerie s’ouvre dès le début de votre mission avec Equimarge.',
    },

    actions: {
      title: 'Plan d’action',
      filter: 'Filtrer par statut',
      all: 'Toutes',
      late: 'En retard',
      noMatch: 'Aucune action ne correspond à ce filtre.',
      none: 'Equimarge n’a pas encore établi votre plan d’action.',
      action: 'Action',
      domain: 'Domaine',
      owner: 'Responsable',
      due: 'Échéance',
      priority: 'Priorité',
      status: 'Statut',
      placeholder: 'Décrivez l’action',
    },

    register: {
      title: 'Registre des activités de traitement',
      note: 'Une fiche par traitement de données personnelles (article 30 du RGPD) : gestion des clients, paie, prospection, vidéoprotection… La CNIL peut demander ce registre lors d’un contrôle.',
      none: 'Equimarge n’a pas encore établi votre registre.',
      unnamed: 'Traitement sans nom',
      sensitivePill: 'Données sensibles',
      // Champs de la fiche (article 30 du RGPD)
      fields: {
        name: { label: 'Nom du traitement', placeholder: 'ex. Gestion des clients' },
        purpose: { label: 'Finalité', placeholder: 'À quoi servent les données ?' },
        data_subjects: { label: 'Personnes concernées', placeholder: 'ex. clients, salariés, prospects' },
        data_categories: { label: 'Catégories de données', placeholder: 'ex. identité, coordonnées, données de facturation' },
        recipients: { label: 'Destinataires', placeholder: 'Services internes, prestataires, organismes' },
        transfers: { label: 'Transferts hors de l’Union européenne', placeholder: 'Pays et garanties, ou « aucun »' },
        retention: { label: 'Durée de conservation', placeholder: 'ex. 3 ans après le dernier contact' },
        security: { label: 'Mesures de sécurité', placeholder: 'ex. accès par mot de passe, sauvegardes, chiffrement' },
      },
      legalBasis: 'Base légale',
      sensitive: 'Données sensibles (santé, opinions, origine, biométrie…) ou relatives aux infractions',
    },

    risks: {
      title: 'Cartographie des risques',
      note: 'Probabilité et impact de 1 (faible) à 5 (très fort). Score égal à probabilité × impact : de 1 à 6 faible, de 8 à 12 moyen, de 15 à 25 élevé.',
      none: 'Aucun risque recensé.',
      noneDomain: 'Aucun risque recensé pour ce domaine.',
      risk: 'Risque',
      domain: 'Domaine',
      probability: 'Probabilité',
      impact: 'Impact',
      score: 'Score',
      measure: 'Mesure de maîtrise',
      status: 'Statut',
      placeholder: 'Décrivez le risque',
      measurePlaceholder: 'Ce qui réduit le risque',
    },

    // Classeur Excel du dossier (bouton « Excel »)
    excel: {
      file: 'conformite',
      summary: 'Synthèse',
      summaryHead: ['Domaine', 'Score', 'Niveau', 'Questions répondues'],
      answeredOf: '{n} sur {total}',
      allDomains: 'Ensemble des domaines',
      assessment: 'Auto-diagnostic',
      assessmentHead: ['Domaine', 'Question', 'Réponse', 'Action recommandée'],
      noAnswer: 'Sans réponse',
      actions: 'Plan d’action',
      actionsHead: ['Action', 'Domaine', 'Responsable', 'Échéance', 'Priorité', 'Statut', 'En retard'],
      register: 'Registre RGPD',
      registerHead: [
        'Traitement', 'Finalité', 'Base légale', 'Personnes concernées', 'Catégories de données', 'Données sensibles',
        'Destinataires', 'Transferts hors UE', 'Durée de conservation', 'Mesures de sécurité',
      ],
      risks: 'Risques',
      risksHead: ['Risque', 'Domaine', 'Probabilité', 'Impact', 'Score', 'Niveau', 'Mesure de maîtrise', 'Statut'],
      infos: 'Demandes d’informations',
      infosHead: ['Demande', 'Précisions', 'Échéance', 'Statut', 'Réponse du client'],
      documents: 'Documents',
      documentsHead: ['Document', 'Origine', 'Date', 'Taille (Ko)'],
      deliverable: 'Livrable Equimarge',
      client: 'Client',
      yes: 'Oui',
      no: 'Non',
    },
  },
};

export default fr;
