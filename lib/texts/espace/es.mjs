// Textes espagnols de l'espace client : même structure que fr.mjs (contrôlée par tests/langues.test.mjs).
// En plus, dans `dossier` : les questions de l'auto-diagnostic et les libellés fixés en français dans lib/conformite.mjs.

const es = {
  nav: {
    label: 'Mi cuenta',
    home: 'Inicio',
    requests: 'Mis solicitudes',
    dossier: 'Mi expediente',
    account: 'Ajustes',
    workspace: 'Panel de trabajo',
  },

  home: {
    title: 'Mi cuenta | Equimarge',
    eyebrow: 'Mi cuenta',
    heading: 'Pendiente ahora',
    late: 'Esperada desde el {date}',
    due: 'Entregar antes del {date}',
    question: 'Pregunta de Equimarge',
    reply: 'Responder',
    messages: { one: 'Un mensaje nuevo de Equimarge', other: '{n} mensajes nuevos de Equimarge' },
    messagesText: 'En la mensajería de su expediente',
    read: 'Leer',
    quotes: { one: 'Un presupuesto por revisar', other: '{n} presupuestos por revisar' },
    quotesText: 'Enviado por correo electrónico. Contéstenos para iniciar el encargo.',
    see: 'Ver',
    finish: 'Terminar su autodiagnóstico',
    start: 'Hacer su autodiagnóstico',
    answered: { one: '{n} respuesta de {total}', other: '{n} respuestas de {total}' },
    duration: '{total} preguntas, unos 10 minutos',
    continue: 'Continuar',
    begin: 'Empezar',
    quote: 'Solicitar un presupuesto',
    quoteText: 'Su autodiagnóstico está terminado. Equimarge puede llevar a cabo las acciones recomendadas.',
    ask: 'Solicitar',
    nothing: 'Nada pendiente por ahora. Cuando Equimarge le haga una pregunta o entregue un documento, lo verá aquí.',
    dossier: 'Mi expediente',
    mission: 'Encargo en curso',
    noMission: 'Todavía no hay ningún encargo. Su autodiagnóstico está guardado en su expediente.',
    deliverables: 'Últimos entregables',
    allDeliverables: 'Todos los entregables',
    open: 'Abrir mi expediente',
    requests: 'Mis solicitudes',
    sent: { one: '{n} solicitud enviada', other: '{n} solicitudes enviadas' },
    pending: ', {n} de ellas en estudio',
    noRequest: 'Todavía no hay ninguna solicitud de presupuesto.',
    follow: 'Ver el estado de mis solicitudes',
    contactTitle: 'Su interlocutor',
    contact: 'Ousmane Donzo sigue su expediente desde la primera conversación hasta la entrega de los documentos.',
    contactMission: ' Durante el encargo, lo más sencillo es la mensajería de su expediente.',
    write: 'Escribir en mi expediente',
  },

  requests: {
    title: 'Mis solicitudes | Equimarge',
    eyebrow: 'Mi cuenta',
    heading: 'Mis solicitudes',
    lead: 'Cada solicitud que envía a Equimarge desde su cuenta aparece aquí, con su estado de avance.',
    failed: 'No se han podido cargar sus solicitudes. Vuelva a cargar la página.',
    follow: 'Seguimiento',
    steps: {
      Nouvelle: { label: 'Recibida', text: 'Le respondemos en 2 días hábiles.' },
      Contactée: { label: 'En estudio', text: 'Nos hemos puesto en contacto con usted.' },
      'Devis envoyé': { label: 'Presupuesto enviado', text: 'Le hemos enviado el presupuesto por correo electrónico.' },
      Gagnée: { label: 'Aceptada', text: 'El encargo ha comenzado.' },
      Perdue: { label: 'Archivada', text: 'Esta solicitud está cerrada.' },
    },
    compliance: 'Presupuesto de adecuación normativa',
    automation: 'Presupuesto de automatización',
    open: 'Abrir mi expediente',
    none: 'Todavía no ha enviado ninguna solicitud. Elija a continuación lo que necesita.',
    newTitle: 'Hacer una nueva solicitud',
    quote: 'Solicitud de presupuesto',
    quoteText: 'Adecuación al RGPD, DPO externo, cumplimiento en materia de IA, prevención del blanqueo.',
  },

  account: {
    title: 'Ajustes | Equimarge',
    eyebrow: 'Mi cuenta',
    heading: 'Ajustes',
    signInTitle: 'Sesión',
    signedIn: 'Sesión iniciada con {email}',
    signOut: 'Cerrar sesión',
    privacy: 'Política de privacidad',
    deleteTitle: 'Eliminar mi cuenta',
    admin: 'La cuenta de administrador de Equimarge no se elimina desde esta página.',
    delete: 'Eliminar mi cuenta…',
    confirm: 'Para confirmar, escriba {word}',
    deleting: 'Eliminando…',
    deleteNow: 'Eliminar definitivamente',
    cancel: 'Cancelar',
    errors: {
      401: 'Debe iniciar sesión.',
      409: 'La cuenta de administrador no se elimina desde esta pantalla.',
      503: 'La eliminación no está disponible por el momento. Escriba a {email}.',
      other: 'No se ha podido eliminar la cuenta por el momento. Vuelva a intentarlo.',
      network: 'No se ha podido eliminar la cuenta: compruebe su conexión y vuelva a intentarlo.',
    },
  },

  deletion: {
    word: 'ELIMINAR',
    erased: 'Se borran inmediatamente: su cuenta y sus credenciales, sus dispositivos suscritos a las notificaciones y su autodiagnóstico.',
    kept: 'Si se ha realizado un encargo, su expediente (solicitudes, documentos, mensajes, entregables) se separa de su cuenta y Equimarge lo conserva durante el tiempo que exigen las obligaciones contractuales y contables. Puede solicitar su supresión escribiendo a {email}.',
  },

  dossierPage: {
    title: 'Mi expediente | Equimarge',
    failed:
      'No se ha podido abrir su expediente. Si es usted el administrador: vuelva a ejecutar el archivo supabase/schema.sql en Supabase (SQL Editor) y después vuelva a cargar la página.',
    eyebrow: 'Mi expediente',
    assessment: 'Autodiagnóstico gratuito',
    heading: 'Mi expediente',
    headingCompany: 'Mi expediente: {company}',
    assessmentHeading: 'Evalúe su cumplimiento',
    lead: 'Responda a las preguntas de Equimarge, suba los documentos solicitados, descargue sus entregables y comuníquese por mensaje.',
    leadOffer: '{offer}. Responda a las preguntas de Equimarge, suba los documentos solicitados, descargue sus entregables y comuníquese por mensaje.',
    assessmentLead: 'Responda a las preguntas ámbito por ámbito para obtener su puntuación. Después, Equimarge puede encargarse de la adecuación por usted.',
  },

  dossier: {
    lang: 'es',
    percent: '{n}\u00a0%',
    tabs: { infos: 'Preguntas', documents: 'Documentos por subir', livrables: 'Entregables', messages: 'Mensajes' },
    tools: 'Herramientas del expediente',
    saved: 'Guardado',
    saving: 'Guardando…',
    saveFailed: 'No se ha podido guardar. Compruebe su conexión.',
    rowLimit: 'Este expediente ha alcanzado el número máximo de filas.',
    replyFailed: 'Respuesta no enviada. Vuelva a intentarlo.',
    tooHeavy: 'Archivo demasiado grande: 10 MB como máximo.',
    uploadFailed: 'Documento no enviado: compruebe su formato (PDF, Word, Excel, imagen, texto).',
    saveDocFailed: 'Documento no guardado. Vuelva a intentarlo.',
    downloadFailed: 'No se ha podido descargar: {error}',
    messageErrors: {
      trop_de_messages: 'Demasiados mensajes en poco tiempo: vuelva a intentarlo dentro de una hora.',
      acces_refuse: 'La mensajería todavía no está abierta para este expediente.',
      limite_de_lignes: 'Este expediente ha alcanzado el número máximo de mensajes.',
      other: 'Mensaje no enviado. Compruebe su conexión y vuelva a intentarlo.',
    },
    setupMissing:
      'Las tablas de los expedientes todavía no existen en la base de datos: vuelva a ejecutar el archivo supabase/schema.sql en Supabase (SQL Editor) y después vuelva a cargar la página.',
    offerTitle: 'Confíe a Equimarge la adecuación de su empresa',
    offerText: 'Usted nos facilita la información, nosotros elaboramos el registro, los procedimientos y el plan de acción, y usted sigue el avance aquí.',
    offerButton: 'Solicitar un presupuesto',
    disclaimer: 'Este autodiagnóstico ofrece referencias de organización; no constituye asesoramiento jurídico.',
    yourAssessment: 'Su autodiagnóstico',
    score: 'Su puntuación',
    duration: 'Unos 10 minutos, 6 ámbitos',
    answered: { one: '{n} respuesta de {total}', other: '{n} respuestas de {total}' },

    questionnaire: {
      note: 'Responda «No aplicable» cuando una pregunta no se aplique: no cuenta en la puntuación. Vuelva a hacer clic en una respuesta para borrarla.',
      visible: ' Equimarge puede ver sus respuestas para preparar su acompañamiento.',
      questions: '{total} preguntas',
      progress: '{answered} / {total} respuestas, {score}',
      action: 'Acción recomendada: {action}',
      inPlan: 'En el plan de acción',
    },

    infos: {
      title: 'Preguntas de Equimarge',
      pending: '{n} por entregar',
      note: 'Lo que Equimarge necesita para avanzar en su expediente. Responda directamente y adjunte sus documentos.',
      empty: 'No hay ninguna solicitud pendiente por ahora.',
      untitled: 'Solicitud sin título',
      before: 'Antes del {date}',
      late: 'Con retraso',
      answer: 'Su respuesta',
      update: 'Actualizar mi respuesta',
      send: 'Enviar mi respuesta',
      attach: 'Adjuntar un documento',
    },

    documents: {
      deliverables: 'Entregables de Equimarge',
      noDeliverable: 'Sus entregables aparecerán aquí en cuanto estén listos.',
      yours: 'Documentos que ha enviado',
      noDocument: 'Ningún documento enviado.',
      headingDeliverables: 'Entregables',
      headingUpload: 'Documentos por subir',
      heading: 'Documentos',
      upload: 'Enviar un documento',
      deliverablesNote: 'Los documentos que Equimarge ha preparado para su empresa. Haga clic para descargarlos.',
      uploadNote: 'Suba aquí los documentos que le pide Equimarge. ',
      formats:
        'PDF, Word, Excel, imágenes o texto, 10 MB como máximo por archivo. Los documentos se guardan en un espacio privado: solo usted y Equimarge tienen acceso. Envíe únicamente lo necesario para el encargo.',
      download: 'Descargar {name}',
    },

    messages: {
      title: 'Mensajes',
      note: 'Escriba a su consultor de Equimarge. Respondemos normalmente en un día hábil.',
      thread: 'Hilo de mensajes',
      empty: 'Todavía no hay mensajes.',
      you: 'Usted',
      read: ', leído',
      label: 'Su mensaje',
      placeholder: 'Escribir a Equimarge…',
      sending: 'Enviando…',
      send: 'Enviar',
      closed: 'La mensajería se abre en cuanto comienza su encargo con Equimarge.',
    },

    actions: {
      title: 'Plan de acción',
      filter: 'Filtrar por estado',
      all: 'Todas',
      late: 'Con retraso',
      noMatch: 'Ninguna acción corresponde a este filtro.',
      none: 'Equimarge todavía no ha elaborado su plan de acción.',
      action: 'Acción',
      domain: 'Ámbito',
      owner: 'Responsable',
      due: 'Plazo',
      priority: 'Prioridad',
      status: 'Estado',
      placeholder: 'Describa la acción',
    },

    register: {
      title: 'Registro de actividades de tratamiento',
      note: 'Una ficha por cada tratamiento de datos personales (artículo 30 del RGPD): gestión de clientes, nóminas, prospección comercial, videovigilancia, etc. La CNIL puede solicitar este registro durante una inspección.',
      none: 'Equimarge todavía no ha elaborado su registro.',
      unnamed: 'Tratamiento sin nombre',
      sensitivePill: 'Datos sensibles',
      fields: {
        name: { label: 'Nombre del tratamiento', placeholder: 'p. ej., Gestión de clientes' },
        purpose: { label: 'Finalidad', placeholder: '¿Para qué se utilizan los datos?' },
        data_subjects: { label: 'Interesados', placeholder: 'p. ej., clientes, empleados, clientes potenciales' },
        data_categories: { label: 'Categorías de datos', placeholder: 'p. ej., identidad, datos de contacto, datos de facturación' },
        recipients: { label: 'Destinatarios', placeholder: 'Departamentos internos, proveedores, organismos' },
        transfers: { label: 'Transferencias fuera de la Unión Europea', placeholder: 'Países y garantías, o «ninguna»' },
        retention: { label: 'Plazo de conservación', placeholder: 'p. ej., 3 años después del último contacto' },
        security: { label: 'Medidas de seguridad', placeholder: 'p. ej., acceso con contraseña, copias de seguridad, cifrado' },
      },
      legalBasis: 'Base jurídica',
      sensitive: 'Datos sensibles (salud, opiniones, origen, biometría, etc.) o relativos a infracciones',
    },

    risks: {
      title: 'Mapa de riesgos',
      note: 'Probabilidad e impacto de 1 (bajo) a 5 (muy alto). Puntuación igual a probabilidad × impacto: de 1 a 6 bajo, de 8 a 12 medio, de 15 a 25 alto.',
      none: 'Ningún riesgo identificado.',
      noneDomain: 'Ningún riesgo identificado para este ámbito.',
      risk: 'Riesgo',
      domain: 'Ámbito',
      probability: 'Probabilidad',
      impact: 'Impacto',
      score: 'Puntuación',
      measure: 'Medida de control',
      status: 'Estado',
      placeholder: 'Describa el riesgo',
      measurePlaceholder: 'Lo que reduce el riesgo',
    },

    excel: {
      file: 'cumplimiento',
      summary: 'Resumen',
      summaryHead: ['Ámbito', 'Puntuación', 'Nivel', 'Preguntas respondidas'],
      answeredOf: '{n} de {total}',
      allDomains: 'Todos los ámbitos',
      assessment: 'Autodiagnóstico',
      assessmentHead: ['Ámbito', 'Pregunta', 'Respuesta', 'Acción recomendada'],
      noAnswer: 'Sin respuesta',
      actions: 'Plan de acción',
      actionsHead: ['Acción', 'Ámbito', 'Responsable', 'Plazo', 'Prioridad', 'Estado', 'Con retraso'],
      register: 'Registro RGPD',
      registerHead: [
        'Tratamiento', 'Finalidad', 'Base jurídica', 'Interesados', 'Categorías de datos', 'Datos sensibles',
        'Destinatarios', 'Transferencias fuera de la UE', 'Plazo de conservación', 'Medidas de seguridad',
      ],
      risks: 'Riesgos',
      risksHead: ['Riesgo', 'Ámbito', 'Probabilidad', 'Impacto', 'Puntuación', 'Nivel', 'Medida de control', 'Estado'],
      infos: 'Solicitudes de información',
      infosHead: ['Solicitud', 'Detalles', 'Plazo', 'Estado', 'Respuesta del cliente'],
      documents: 'Documentos',
      documentsHead: ['Documento', 'Origen', 'Fecha', 'Tamaño (KB)'],
      deliverable: 'Entregable de Equimarge',
      client: 'Cliente',
      yes: 'Sí',
      no: 'No',
    },

    // Libellés fixés en français dans lib/conformite.mjs et components/offers.js, traduits ici pour l'affichage.
    // La clé est le libellé français : la base et le poste de travail gardent le français.
    labels: {
      // Domaines
      'RGPD et DPO': 'RGPD y DPO',
      'Intelligence artificielle': 'Inteligencia artificial',
      'Anti-blanchiment': 'Prevención del blanqueo de capitales',
      Anticorruption: 'Anticorrupción',
      'Procédures internes': 'Procedimientos internos',
      'Droit social': 'Derecho laboral',
      Autre: 'Otro',
      // Réponses
      Oui: 'Sí',
      'En partie': 'En parte',
      Non: 'No',
      'Non concerné': 'No aplicable',
      // Statuts des actions et des dossiers, niveaux des scores
      'À faire': 'Pendiente',
      'En cours': 'En curso',
      Terminé: 'Completado',
      'Auto-diagnostic': 'Autodiagnóstico',
      Suspendu: 'En pausa',
      'Non évalué': 'Sin evaluar',
      Conforme: 'Conforme',
      'À traiter': 'Por resolver',
      // Priorités et niveaux des risques
      Haute: 'Alta',
      Moyenne: 'Media',
      Basse: 'Baja',
      Élevé: 'Alto',
      Moyen: 'Medio',
      Faible: 'Bajo',
      // Statuts des risques et des demandes d'informations
      Ouvert: 'Abierto',
      Maîtrisé: 'Controlado',
      'À fournir': 'Por entregar',
      Fourni: 'Entregado',
      Validé: 'Validado',
      // Bases légales (article 6 du RGPD)
      Consentement: 'Consentimiento',
      Contrat: 'Contrato',
      'Obligation légale': 'Obligación legal',
      'Sauvegarde des intérêts vitaux': 'Intereses vitales',
      'Mission d’intérêt public': 'Misión de interés público',
      'Intérêt légitime': 'Interés legítimo',
      // Prestations d'un dossier (MISSIONS) et thèmes d'une demande de devis
      'Mise en conformité RGPD': 'Adecuación al RGPD',
      'DPO externalisé': 'DPO externo',
      'Anti-blanchiment (LCB-FT)': 'Prevención del blanqueo de capitales (PBC/FT)',
      'Intelligence artificielle (AI Act)': 'Inteligencia artificial (Reglamento de IA)',
      'Anticorruption (Sapin II)': 'Anticorrupción (Sapin II)',
      RGPD: 'RGPD',
      'Politiques et procédures internes': 'Políticas y procedimientos internos',
      'À préciser': 'Por precisar',
    },

    // Questions de l'auto-diagnostic (lib/conformite.mjs), par clé
    questions: {
      rgpd_registre: {
        text: '¿Lleva un registro actualizado de sus tratamientos de datos personales?',
        action: 'Elaborar el registro de actividades de tratamiento.',
      },
      rgpd_information: {
        text: '¿Se informa a clientes, empleados y clientes potenciales del uso de sus datos (cláusulas informativas, política de privacidad)?',
        action: 'Incluir cláusulas informativas en cada formulario y documento de recogida de datos.',
      },
      rgpd_droits: {
        text: '¿Sabe responder en el plazo de un mes a una solicitud de acceso, rectificación o supresión?',
        action: 'Redactar el procedimiento de respuesta a las solicitudes de ejercicio de derechos y designar a quién las gestiona.',
      },
      rgpd_soustraitants: {
        text: '¿Los contratos con los proveedores que tratan datos por cuenta suya incluyen las cláusulas del artículo 28 del RGPD?',
        action: 'Inventariar a los encargados del tratamiento y completar sus contratos (cláusulas del artículo 28).',
      },
      rgpd_violations: {
        text: '¿Sabe documentar una violación de datos y notificarla a la CNIL en un plazo de 72 horas cuando entraña un riesgo?',
        action: 'Crear un registro de violaciones y un procedimiento de notificación a la CNIL.',
      },
      rgpd_securite: {
        text: '¿El acceso a los datos está limitado y protegido (contraseñas robustas, permisos por perfil, copias de seguridad)?',
        action: 'Revisar los permisos de acceso, exigir contraseñas robustas y probar las copias de seguridad.',
      },
      rgpd_conservation: {
        text: '¿Ha fijado un plazo de conservación para cada tipo de datos y lo respeta?',
        action: 'Fijar los plazos de conservación en el registro y organizar las supresiones.',
      },
      rgpd_cookies: {
        text: '¿Su sitio web recoge el consentimiento antes de instalar cookies de medición de audiencia o de publicidad?',
        action: 'Instalar un banner de consentimiento conforme a las recomendaciones de la CNIL.',
      },
      rgpd_dpo: {
        text: 'Si es un organismo público o trata datos sensibles o a gran escala, ¿ha designado un DPO?',
        action: 'Designar un delegado de protección de datos, interno o externo, y comunicarlo a la CNIL.',
      },

      ia_inventaire: {
        text: '¿Ha inventariado las herramientas de IA que se utilizan en la empresa (asistentes, chatbots, programas con IA integrada)?',
        action: 'Elaborar el inventario de las herramientas de IA y de sus usos.',
      },
      ia_formation: {
        text: '¿Las personas que utilizan estas herramientas están formadas sobre sus límites y sus riesgos?',
        action: 'Organizar una formación sobre el uso de la IA para los usuarios.',
      },
      ia_charte: {
        text: '¿Una política de uso precisa los usos autorizados y la información que nunca debe introducirse en una herramienta de IA?',
        action: 'Redactar y difundir una política de uso de la IA.',
      },
      ia_transparence: {
        text: '¿Las personas que interactúan con un chatbot o reciben contenido generado por IA están informadas de ello?',
        action: 'Añadir un aviso informativo sobre las interacciones y los contenidos generados por IA.',
      },
      ia_interdits: {
        text: '¿Ha comprobado que ningún uso entra en las prácticas prohibidas (puntuación social, reconocimiento de emociones en el trabajo, etc.)?',
        action: 'Revisar cada uso a la luz de las prácticas prohibidas por el Reglamento europeo de IA.',
      },
      ia_hautrisque: {
        text: 'Si la IA se utiliza para la selección de personal, la evaluación de empleados o la concesión de créditos, ¿ha identificado las obligaciones de los sistemas de alto riesgo?',
        action: 'Identificar los sistemas de alto riesgo y las obligaciones que se les aplican.',
      },
      ia_rgpd: {
        text: '¿Los datos personales que tratan sus herramientas de IA figuran en el registro y están regulados por contrato?',
        action: 'Incluir los tratamientos con IA en el registro y revisar los contratos de los proveedores.',
      },

      lcbft_assujetti: {
        text: '¿Ha comprobado si su actividad está sujeta a la normativa de prevención del blanqueo de capitales (artículo L561-2 del Código Monetario y Financiero francés)?',
        action: 'Comprobar si la actividad está sujeta a la normativa de PBC/FT.',
      },
      lcbft_classification: {
        text: '¿Dispone de una clasificación de los riesgos de blanqueo propia de su actividad?',
        action: 'Elaborar la clasificación de los riesgos de blanqueo de capitales y de financiación del terrorismo.',
      },
      lcbft_identification: {
        text: '¿Identifica y verifica la identidad de sus clientes y de sus titulares reales antes de iniciar la relación de negocios?',
        action: 'Formalizar el procedimiento de identificación de los clientes y de los titulares reales.',
      },
      lcbft_vigilance: {
        text: '¿Adapta la diligencia debida al riesgo (diligencia reforzada para las personas con responsabilidad pública y los países de riesgo)?',
        action: 'Definir los niveles de diligencia debida y los casos de diligencia reforzada.',
      },
      lcbft_tracfin: {
        text: '¿Ha designado un declarante y un corresponsal ante Tracfin, y sabe presentar una comunicación de operación sospechosa?',
        action: 'Designar al declarante y al corresponsal ante Tracfin y redactar el procedimiento de comunicación.',
      },
      lcbft_gel: {
        text: '¿Controla a sus clientes frente a las medidas de congelación de bienes?',
        action: 'Implantar el control de los clientes frente al registro nacional de congelación de bienes.',
      },
      lcbft_formation: {
        text: '¿Sus empleados reciben formación periódica en prevención del blanqueo de capitales?',
        action: 'Planificar una formación en PBC/FT para los empleados.',
      },
      lcbft_conservation: {
        text: '¿Conserva durante 5 años los documentos de identificación y la información sobre las operaciones?',
        action: 'Organizar el archivo de los documentos de PBC/FT durante 5 años.',
      },

      sapin_concerne: {
        text: '¿Sabe si le afecta el artículo 17 de la ley Sapin II, o si sus clientes esperan de usted un programa anticorrupción?',
        action: 'Comprobar la aplicación de la ley Sapin II y las exigencias de los grandes clientes.',
      },
      sapin_cartographie: {
        text: '¿Dispone de un mapa de riesgos de corrupción?',
        action: 'Elaborar el mapa de riesgos de corrupción.',
      },
      sapin_code: {
        text: '¿Un código de conducta define los comportamientos prohibidos (regalos, invitaciones, conflictos de intereses)?',
        action: 'Redactar el código de conducta anticorrupción.',
      },
      sapin_alerte: {
        text: '¿Dispone de un sistema interno de denuncias (obligatorio a partir de 50 empleados)?',
        action: 'Implantar el procedimiento interno de recepción y tramitación de denuncias.',
      },
      sapin_tiers: {
        text: '¿Evalúa la integridad de sus clientes, proveedores e intermediarios?',
        action: 'Implantar la evaluación de terceros según su nivel de riesgo.',
      },
      sapin_controles: {
        text: '¿Existen controles contables que permitan detectar pagos inusuales?',
        action: 'Definir controles contables anticorrupción.',
      },
      sapin_formation: {
        text: '¿Las personas más expuestas reciben formación en prevención de la corrupción?',
        action: 'Formar a las funciones expuestas (compras, ventas, dirección).',
      },

      proc_delegations: {
        text: '¿Están formalizados los poderes y las delegaciones de firma?',
        action: 'Formalizar las delegaciones de poder y de firma.',
      },
      proc_achats: {
        text: '¿Existe un procedimiento que regule las compras y la aprobación de los gastos?',
        action: 'Redactar el procedimiento de compras y los umbrales de aprobación.',
      },
      proc_separation: {
        text: '¿Las tareas sensibles (pedido, recepción, pago) se reparten entre varias personas?',
        action: 'Separar las tareas de pedido, recepción y pago.',
      },
      proc_documentees: {
        text: '¿Sus procedimientos clave están por escrito, actualizados y al alcance de los equipos?',
        action: 'Reunir y actualizar los procedimientos clave en un espacio compartido.',
      },
      proc_controle: {
        text: '¿Hay controles periódicos que comprueben que se aplican los procedimientos?',
        action: 'Planificar controles periódicos de la aplicación de los procedimientos.',
      },
      proc_continuite: {
        text: '¿Sabe mantener la actividad si falta una persona clave o se produce una avería informática?',
        action: 'Preparar un plan de continuidad de la actividad.',
      },

      social_duerp: {
        text: '¿Está actualizado su documento único de evaluación de riesgos laborales (DUERP)?',
        action: 'Actualizar el documento único de evaluación de riesgos.',
      },
      social_affichages: {
        text: '¿Están colocados los avisos obligatorios (inspección de trabajo, servicio de salud laboral, horarios, instrucciones de seguridad)?',
        action: 'Colocar los avisos obligatorios.',
      },
      social_registre: {
        text: '¿Lleva el registro único de personal?',
        action: 'Abrir el registro único de personal y mantenerlo actualizado.',
      },
      social_reglement: {
        text: 'Si tiene al menos 50 empleados, ¿está actualizado su reglamento interno?',
        action: 'Actualizar el reglamento interno.',
      },
      social_temps: {
        text: '¿Se registran y respetan el tiempo de trabajo y los descansos?',
        action: 'Implantar el registro del tiempo de trabajo y de los descansos.',
      },
      social_entretiens: {
        text: '¿Se celebran cada dos años las entrevistas profesionales obligatorias?',
        action: 'Planificar las entrevistas profesionales.',
      },
      social_harcelement: {
        text: '¿Se cumplen las obligaciones de prevención del acoso (información a los empleados, referentes cuando se exigen)?',
        action: 'Implantar la información y los referentes en materia de acoso exigidos.',
      },
    },
  },
};

export default es;
