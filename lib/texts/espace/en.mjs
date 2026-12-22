// Textes anglais de l'espace client : même structure que fr.mjs (contrôlée par tests/langues.test.mjs).
// En plus, dans `dossier` : les questions de l'auto-diagnostic et les libellés fixés en français dans lib/conformite.mjs.

const en = {
  nav: {
    label: 'My account',
    home: 'Home',
    requests: 'My requests',
    dossier: 'My file',
    account: 'Settings',
    workspace: 'Workspace',
  },

  home: {
    title: 'My account | Equimarge',
    eyebrow: 'My account',
    heading: 'To do now',
    late: 'Expected since {date}',
    due: 'To provide by {date}',
    question: 'Question from Equimarge',
    reply: 'Reply',
    messages: { one: 'One new message from Equimarge', other: '{n} new messages from Equimarge' },
    messagesText: 'In the messages of your file',
    read: 'Read',
    quotes: { one: 'One quote to review', other: '{n} quotes to review' },
    quotesText: 'Sent by email. Reply to us to start the assignment.',
    see: 'View',
    finish: 'Finish your self-assessment',
    start: 'Take your self-assessment',
    answered: { one: '{n} answer out of {total}', other: '{n} answers out of {total}' },
    duration: '{total} questions, about 10 minutes',
    continue: 'Continue',
    begin: 'Start',
    quote: 'Request a quote',
    quoteText: 'Your self-assessment is complete. Equimarge can carry out the recommended actions.',
    ask: 'Request',
    nothing: 'Nothing to do for now. When Equimarge asks you a question or delivers a document, you will see it here.',
    dossier: 'My file',
    mission: 'Assignment in progress',
    noMission: 'No assignment yet. Your self-assessment is saved in your file.',
    deliverables: 'Latest deliverables',
    allDeliverables: 'All deliverables',
    open: 'Open my file',
    requests: 'My requests',
    sent: { one: '{n} request sent', other: '{n} requests sent' },
    pending: ', {n} of them under review',
    noRequest: 'No quote request yet.',
    follow: 'See the status of my requests',
    contactTitle: 'Your contact',
    contact: 'Ousmane Donzo handles your file from the first conversation to the delivery of the documents.',
    contactMission: ' During the assignment, the easiest way to get in touch is through the messages in your file.',
    write: 'Write in my file',
  },

  requests: {
    title: 'My requests | Equimarge',
    eyebrow: 'My account',
    heading: 'My requests',
    lead: 'Every request you send to Equimarge from your account appears here, with its progress.',
    failed: 'Your requests could not be loaded. Reload the page.',
    follow: 'Progress',
    steps: {
      Nouvelle: { label: 'Received', text: 'We will reply within 2 business days.' },
      Contactée: { label: 'Under review', text: 'We have been in touch with you.' },
      'Devis envoyé': { label: 'Quote sent', text: 'The quote has been sent to you by email.' },
      Gagnée: { label: 'Accepted', text: 'The assignment has started.' },
      Perdue: { label: 'Closed', text: 'This request is closed.' },
    },
    compliance: 'Compliance quote',
    automation: 'Automation quote',
    open: 'Open my file',
    none: 'You have not sent a request yet. Choose what you need below.',
    newTitle: 'Make a new request',
    quote: 'Quote request',
    quoteText: 'GDPR compliance, outsourced DPO, AI compliance, anti-money laundering.',
  },

  account: {
    title: 'Settings | Equimarge',
    eyebrow: 'My account',
    heading: 'Settings',
    signInTitle: 'Sign-in',
    signedIn: 'Signed in as {email}',
    signOut: 'Sign out',
    privacy: 'Privacy policy',
    deleteTitle: 'Delete my account',
    admin: 'The Equimarge administrator account cannot be deleted from this page.',
    delete: 'Delete my account…',
    confirm: 'To confirm, type {word}',
    deleting: 'Deleting…',
    deleteNow: 'Delete permanently',
    cancel: 'Cancel',
    errors: {
      401: 'You need to sign in.',
      409: 'The administrator account cannot be deleted from this screen.',
      503: 'Deletion is unavailable for the moment. Write to {email}.',
      other: 'The account could not be deleted for the moment. Try again.',
      network: 'The account could not be deleted: check your connection and try again.',
    },
  },

  deletion: {
    word: 'DELETE',
    erased: 'Erased immediately: your account and sign-in details, your devices registered for notifications and your self-assessment.',
    kept: 'If an assignment has been carried out, its file (requests, documents, messages, deliverables) is detached from your account and kept by Equimarge for as long as contractual and accounting obligations require. You can ask for it to be erased by writing to {email}.',
  },

  dossierPage: {
    title: 'My file | Equimarge',
    failed:
      'Your file could not be opened. If you are the administrator: run the supabase/schema.sql file again in Supabase (SQL Editor), then reload the page.',
    eyebrow: 'My file',
    assessment: 'Free self-assessment',
    heading: 'My file',
    headingCompany: 'My file: {company}',
    assessmentHeading: 'Assess your compliance',
    lead: 'Answer Equimarge’s questions, upload the documents requested, download your deliverables and exchange messages.',
    leadOffer: '{offer}. Answer Equimarge’s questions, upload the documents requested, download your deliverables and exchange messages.',
    assessmentLead: 'Answer the questions area by area to get your score. Equimarge can then bring your company into compliance for you.',
  },

  dossier: {
    lang: 'en',
    percent: '{n}%',
    tabs: { infos: 'Questions', documents: 'Documents to upload', livrables: 'Deliverables', messages: 'Messages' },
    tools: 'File tools',
    saved: 'Saved',
    saving: 'Saving…',
    saveFailed: 'Saving failed. Check your connection.',
    rowLimit: 'This file has reached its maximum number of rows.',
    replyFailed: 'Answer not sent. Try again.',
    tooHeavy: 'File too large: 10 MB maximum.',
    uploadFailed: 'Document not sent: check its format (PDF, Word, Excel, image, text).',
    saveDocFailed: 'Document not saved. Try again.',
    downloadFailed: 'Download failed: {error}',
    messageErrors: {
      trop_de_messages: 'Too many messages in a short time: try again in an hour.',
      acces_refuse: 'Messaging is not open yet for this file.',
      limite_de_lignes: 'This file has reached the maximum number of messages.',
      other: 'Message not sent. Check your connection and try again.',
    },
    setupMissing:
      'The file tables do not exist in the database yet: run the supabase/schema.sql file again in Supabase (SQL Editor), then reload the page.',
    offerTitle: 'Let Equimarge bring your company into compliance',
    offerText: 'You send us the information, we write the record of processing, the procedures and the action plan, and you follow the progress here.',
    offerButton: 'Request a quote',
    disclaimer: 'This self-assessment gives organisational pointers; it does not constitute legal advice.',
    yourAssessment: 'Your self-assessment',
    score: 'Your score',
    duration: 'About 10 minutes, 6 areas',
    answered: { one: '{n} answer out of {total}', other: '{n} answers out of {total}' },

    questionnaire: {
      note: 'Answer “Not applicable” when a question does not apply: it does not count towards the score. Click an answer again to clear it.',
      visible: ' Equimarge can see your answers to prepare its support.',
      questions: '{total} questions',
      progress: '{answered} / {total} answers, {score}',
      action: 'Recommended action: {action}',
      inPlan: 'In the action plan',
    },

    infos: {
      title: 'Questions from Equimarge',
      pending: '{n} to provide',
      note: 'What Equimarge needs to move your file forward. Reply directly and attach your documents.',
      empty: 'No pending request for now.',
      untitled: 'Untitled request',
      before: 'By {date}',
      late: 'Overdue',
      answer: 'Your answer',
      update: 'Update my answer',
      send: 'Send my answer',
      attach: 'Attach a document',
    },

    documents: {
      deliverables: 'Deliverables from Equimarge',
      noDeliverable: 'Your deliverables will appear here as soon as they are ready.',
      yours: 'Documents you have sent',
      noDocument: 'No document sent.',
      headingDeliverables: 'Deliverables',
      headingUpload: 'Documents to upload',
      heading: 'Documents',
      upload: 'Send a document',
      deliverablesNote: 'The documents Equimarge has prepared for your company. Click to download them.',
      uploadNote: 'Upload the documents Equimarge has asked for here. ',
      formats:
        'PDF, Word, Excel, images or text, 10 MB maximum per file. Documents are stored in a private area: only you and Equimarge have access to them. Only send what the assignment requires.',
      download: 'Download {name}',
    },

    messages: {
      title: 'Messages',
      note: 'Write to your Equimarge consultant. We usually reply within one business day.',
      thread: 'Message thread',
      empty: 'No messages yet.',
      you: 'You',
      read: ', read',
      label: 'Your message',
      placeholder: 'Write to Equimarge…',
      sending: 'Sending…',
      send: 'Send',
      closed: 'Messaging opens as soon as your assignment with Equimarge starts.',
    },

    actions: {
      title: 'Action plan',
      filter: 'Filter by status',
      all: 'All',
      late: 'Overdue',
      noMatch: 'No action matches this filter.',
      none: 'Equimarge has not drawn up your action plan yet.',
      action: 'Action',
      domain: 'Area',
      owner: 'Owner',
      due: 'Due date',
      priority: 'Priority',
      status: 'Status',
      placeholder: 'Describe the action',
    },

    register: {
      title: 'Record of processing activities',
      note: 'One entry for each processing of personal data (Article 30 of the GDPR): customer management, payroll, marketing, video surveillance, etc. The CNIL can ask to see this record during an inspection.',
      none: 'Equimarge has not drawn up your record of processing yet.',
      unnamed: 'Unnamed processing',
      sensitivePill: 'Sensitive data',
      fields: {
        name: { label: 'Name of the processing', placeholder: 'e.g. Customer management' },
        purpose: { label: 'Purpose', placeholder: 'What is the data used for?' },
        data_subjects: { label: 'Data subjects', placeholder: 'e.g. customers, employees, prospects' },
        data_categories: { label: 'Categories of data', placeholder: 'e.g. identity, contact details, billing data' },
        recipients: { label: 'Recipients', placeholder: 'Internal departments, service providers, organisations' },
        transfers: { label: 'Transfers outside the European Union', placeholder: 'Countries and safeguards, or “none”' },
        retention: { label: 'Retention period', placeholder: 'e.g. 3 years after the last contact' },
        security: { label: 'Security measures', placeholder: 'e.g. password access, backups, encryption' },
      },
      legalBasis: 'Legal basis',
      sensitive: 'Sensitive data (health, opinions, origin, biometrics, etc.) or data relating to offences',
    },

    risks: {
      title: 'Risk map',
      note: 'Likelihood and impact from 1 (low) to 5 (very high). Score equal to likelihood × impact: 1 to 6 low, 8 to 12 medium, 15 to 25 high.',
      none: 'No risks identified.',
      noneDomain: 'No risks identified for this area.',
      risk: 'Risk',
      domain: 'Area',
      probability: 'Likelihood',
      impact: 'Impact',
      score: 'Score',
      measure: 'Control measure',
      status: 'Status',
      placeholder: 'Describe the risk',
      measurePlaceholder: 'What reduces the risk',
    },

    excel: {
      file: 'compliance',
      summary: 'Summary',
      summaryHead: ['Area', 'Score', 'Level', 'Questions answered'],
      answeredOf: '{n} out of {total}',
      allDomains: 'All areas',
      assessment: 'Self-assessment',
      assessmentHead: ['Area', 'Question', 'Answer', 'Recommended action'],
      noAnswer: 'No answer',
      actions: 'Action plan',
      actionsHead: ['Action', 'Area', 'Owner', 'Due date', 'Priority', 'Status', 'Overdue'],
      register: 'Record of processing',
      registerHead: [
        'Processing', 'Purpose', 'Legal basis', 'Data subjects', 'Categories of data', 'Sensitive data',
        'Recipients', 'Transfers outside the EU', 'Retention period', 'Security measures',
      ],
      risks: 'Risks',
      risksHead: ['Risk', 'Area', 'Likelihood', 'Impact', 'Score', 'Level', 'Control measure', 'Status'],
      infos: 'Information requests',
      infosHead: ['Request', 'Details', 'Due date', 'Status', 'Client answer'],
      documents: 'Documents',
      documentsHead: ['Document', 'Source', 'Date', 'Size (KB)'],
      deliverable: 'Equimarge deliverable',
      client: 'Client',
      yes: 'Yes',
      no: 'No',
    },

    // Libellés fixés en français dans lib/conformite.mjs et components/offers.js, traduits ici pour l'affichage.
    // La clé est le libellé français : la base et le poste de travail gardent le français.
    labels: {
      // Domaines
      'RGPD et DPO': 'GDPR and DPO',
      'Intelligence artificielle': 'Artificial intelligence',
      'Anti-blanchiment': 'Anti-money laundering',
      Anticorruption: 'Anti-corruption',
      'Procédures internes': 'Internal procedures',
      'Droit social': 'Employment law',
      Autre: 'Other',
      // Réponses
      Oui: 'Yes',
      'En partie': 'Partly',
      Non: 'No',
      'Non concerné': 'Not applicable',
      // Statuts des actions et des dossiers, niveaux des scores
      'À faire': 'To do',
      'En cours': 'In progress',
      Terminé: 'Completed',
      'Auto-diagnostic': 'Self-assessment',
      Suspendu: 'On hold',
      'Non évalué': 'Not assessed',
      Conforme: 'Compliant',
      'À traiter': 'Action needed',
      // Priorités et niveaux des risques
      Haute: 'High',
      Moyenne: 'Medium',
      Basse: 'Low',
      Élevé: 'High',
      Moyen: 'Medium',
      Faible: 'Low',
      // Statuts des risques et des demandes d'informations
      Ouvert: 'Open',
      Maîtrisé: 'Under control',
      'À fournir': 'To provide',
      Fourni: 'Provided',
      Validé: 'Approved',
      // Bases légales (article 6 du RGPD)
      Consentement: 'Consent',
      Contrat: 'Contract',
      'Obligation légale': 'Legal obligation',
      'Sauvegarde des intérêts vitaux': 'Vital interests',
      'Mission d’intérêt public': 'Public task',
      'Intérêt légitime': 'Legitimate interests',
      // Prestations d'un dossier (MISSIONS) et thèmes d'une demande de devis
      'Mise en conformité RGPD': 'GDPR compliance',
      'DPO externalisé': 'Outsourced DPO',
      'Anti-blanchiment (LCB-FT)': 'Anti-money laundering (AML/CFT)',
      'Intelligence artificielle (AI Act)': 'Artificial intelligence (AI Act)',
      'Anticorruption (Sapin II)': 'Anti-corruption (Sapin II)',
      RGPD: 'GDPR',
      'Politiques et procédures internes': 'Internal policies and procedures',
      'À préciser': 'To be specified',
    },

    // Questions de l'auto-diagnostic (lib/conformite.mjs), par clé
    questions: {
      rgpd_registre: {
        text: 'Do you keep an up-to-date record of your personal data processing activities?',
        action: 'Draw up the record of processing activities.',
      },
      rgpd_information: {
        text: 'Are customers, employees and prospects informed about how their data is used (privacy notices, privacy policy)?',
        action: 'Add privacy notices to every form and document used to collect data.',
      },
      rgpd_droits: {
        text: 'Can you respond within one month to a request for access, rectification or erasure?',
        action: 'Write the procedure for handling requests from individuals and decide who handles them.',
      },
      rgpd_soustraitants: {
        text: 'Do your contracts with the service providers that process data on your behalf contain the clauses required by Article 28 of the GDPR?',
        action: 'List your processors and have their contracts completed (Article 28 clauses).',
      },
      rgpd_violations: {
        text: 'Can you document a data breach and notify the CNIL within 72 hours when it presents a risk?',
        action: 'Set up a data breach register and a procedure for notifying the CNIL.',
      },
      rgpd_securite: {
        text: 'Is access to data restricted and protected (strong passwords, role-based permissions, backups)?',
        action: 'Review access rights, require strong passwords and test your backups.',
      },
      rgpd_conservation: {
        text: 'Have you set a retention period for each type of data, and do you stick to it?',
        action: 'Set retention periods in the record of processing and organise deletions.',
      },
      rgpd_cookies: {
        text: 'Does your website obtain consent before placing audience measurement or advertising cookies?',
        action: 'Install a consent banner that follows the CNIL’s recommendations.',
      },
      rgpd_dpo: {
        text: 'If you are a public body or process sensitive data or data on a large scale, have you designated a DPO?',
        action: 'Designate a data protection officer, internal or external, and register them with the CNIL.',
      },

      ia_inventaire: {
        text: 'Have you listed the AI tools used in your company (assistants, chatbots, software with built-in AI)?',
        action: 'Draw up an inventory of AI tools and how they are used.',
      },
      ia_formation: {
        text: 'Are the people who use these tools trained in their limitations and risks?',
        action: 'Organise training on the use of AI for users.',
      },
      ia_charte: {
        text: 'Does a policy set out the permitted uses and the information that must never be entered into an AI tool?',
        action: 'Write and circulate an AI use policy.',
      },
      ia_transparence: {
        text: 'Are people who interact with a chatbot, or receive AI-generated content, informed of this?',
        action: 'Add a notice about interactions with AI and AI-generated content.',
      },
      ia_interdits: {
        text: 'Have you checked that none of your uses falls under the prohibited practices (social scoring, emotion recognition in the workplace, etc.)?',
        action: 'Check each use against the practices prohibited by the EU AI Act.',
      },
      ia_hautrisque: {
        text: 'If AI is used for recruitment, employee assessment or credit decisions, have you identified the obligations for high-risk systems?',
        action: 'Identify the high-risk systems and the obligations that apply to them.',
      },
      ia_rgpd: {
        text: 'Is the personal data processed by your AI tools included in your record of processing and covered by contracts?',
        action: 'Add AI-based processing to the record and check your suppliers’ contracts.',
      },

      lcbft_assujetti: {
        text: 'Have you checked whether your business is subject to anti-money laundering rules (Article L561-2 of the French Monetary and Financial Code)?',
        action: 'Check whether the business is subject to AML/CFT rules.',
      },
      lcbft_classification: {
        text: 'Do you have a money laundering risk classification specific to your business?',
        action: 'Draw up the classification of money laundering and terrorist financing risks.',
      },
      lcbft_identification: {
        text: 'Do you identify and verify the identity of your customers and their beneficial owners before entering into a business relationship?',
        action: 'Formalise the procedure for identifying customers and beneficial owners.',
      },
      lcbft_vigilance: {
        text: 'Do you adjust your due diligence to the risk (enhanced due diligence for politically exposed persons and high-risk countries)?',
        action: 'Define the levels of due diligence and the cases that require enhanced due diligence.',
      },
      lcbft_tracfin: {
        text: 'Have you appointed a Tracfin reporting officer and correspondent, and do you know how to file a suspicious activity report?',
        action: 'Appoint the Tracfin reporting officer and correspondent and write the reporting procedure.',
      },
      lcbft_gel: {
        text: 'Do you screen your customers against asset freezing measures?',
        action: 'Set up customer screening against the national register of asset freezes.',
      },
      lcbft_formation: {
        text: 'Are your staff regularly trained in anti-money laundering?',
        action: 'Plan AML/CFT training for staff.',
      },
      lcbft_conservation: {
        text: 'Do you keep identification documents and transaction information for 5 years?',
        action: 'Organise the archiving of AML/CFT documents for 5 years.',
      },

      sapin_concerne: {
        text: 'Do you know whether Article 17 of the Sapin II Act applies to you, or whether your customers expect you to have an anti-corruption programme?',
        action: 'Check whether the Sapin II Act applies and what your key accounts require.',
      },
      sapin_cartographie: {
        text: 'Do you have a corruption risk map?',
        action: 'Draw up the corruption risk map.',
      },
      sapin_code: {
        text: 'Does a code of conduct define prohibited behaviour (gifts, hospitality, conflicts of interest)?',
        action: 'Write the anti-corruption code of conduct.',
      },
      sapin_alerte: {
        text: 'Do you have an internal whistleblowing system (mandatory from 50 employees)?',
        action: 'Set up the internal procedure for receiving and handling reports.',
      },
      sapin_tiers: {
        text: 'Do you assess the integrity of your customers, suppliers and intermediaries?',
        action: 'Set up the assessment of third parties according to their level of risk.',
      },
      sapin_controles: {
        text: 'Do accounting controls make it possible to detect unusual payments?',
        action: 'Define anti-corruption accounting controls.',
      },
      sapin_formation: {
        text: 'Are the most exposed staff trained in preventing corruption?',
        action: 'Train the exposed functions (purchasing, sales, management).',
      },

      proc_delegations: {
        text: 'Are powers and signing authorities formally set out?',
        action: 'Formalise delegations of authority and signing authority.',
      },
      proc_achats: {
        text: 'Is there a procedure governing purchases and the approval of expenditure?',
        action: 'Write the purchasing procedure and the approval thresholds.',
      },
      proc_separation: {
        text: 'Are sensitive tasks (ordering, receiving, payment) split between several people?',
        action: 'Separate ordering, receiving and payment tasks.',
      },
      proc_documentees: {
        text: 'Are your key procedures written down, up to date and accessible to your teams?',
        action: 'Gather and update the key procedures in a shared space.',
      },
      proc_controle: {
        text: 'Do regular checks verify that the procedures are applied?',
        action: 'Plan regular checks on how the procedures are applied.',
      },
      proc_continuite: {
        text: 'Can you keep the business running if a key person is absent or your IT systems fail?',
        action: 'Prepare a business continuity plan.',
      },

      social_duerp: {
        text: 'Is your occupational risk assessment document (DUERP) up to date?',
        action: 'Update the occupational risk assessment document.',
      },
      social_affichages: {
        text: 'Are the mandatory workplace notices displayed (labour inspectorate, occupational health service, working hours, safety instructions)?',
        action: 'Display the mandatory workplace notices.',
      },
      social_registre: {
        text: 'Do you keep the single staff register?',
        action: 'Open the single staff register and keep it up to date.',
      },
      social_reglement: {
        text: 'If you have at least 50 employees, are your internal rules (règlement intérieur) up to date?',
        action: 'Update the internal rules.',
      },
      social_temps: {
        text: 'Are working time and rest periods recorded and complied with?',
        action: 'Set up the recording of working time and rest periods.',
      },
      social_entretiens: {
        text: 'Do the career development interviews (entretiens professionnels) take place every two years?',
        action: 'Schedule the career development interviews.',
      },
      social_harcelement: {
        text: 'Are the obligations to prevent harassment met (informing employees, harassment officers where required)?',
        action: 'Set up the required information and harassment officers.',
      },
    },
  },
};

export default en;
