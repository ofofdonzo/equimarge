import { pathFor } from './i18n.mjs';

// Guides pratiques publiés sur /guides, /en/guides et /es/guias. Chaque affirmation juridique renvoie à une source
// officielle listée en bas du guide.
// `page` : nom de la page dans PAGES (lib/i18n.mjs), qui porte l'adresse du guide dans chaque langue.
// `offer` : offre proposée en bas du guide (clé de PRESTATIONS).
// Un bloc de contenu est soit un paragraphe (chaîne), soit une liste ({ list: [...] }).
export const GUIDES = [
  {
    page: 'guideDpo',
    offer: 'dpo',
    updated: '2026-11-10',
    fr: {
      title: 'DPO : dans quels cas la désignation est-elle obligatoire ?',
      description: 'Les trois cas où le RGPD impose un délégué à la protection des données, ce que recouvre la « grande échelle », et le choix entre un DPO interne et un DPO externalisé.',
      intro: 'Le délégué à la protection des données (DPO) conseille l’entreprise et contrôle le respect du RGPD. Sa désignation est obligatoire dans trois cas, et facultative dans les autres.',
      sections: [
        {
          title: 'Les trois cas de désignation obligatoire',
          body: [
            { list: ['Les autorités et organismes publics.', 'Les organismes dont l’activité de base consiste en un suivi régulier et systématique des personnes à grande échelle. La CNIL cite les assureurs et les banques pour leurs fichiers clients, ainsi que les opérateurs téléphoniques.', 'Les organismes qui traitent à grande échelle des données sensibles (santé, biométrie, génétique) ou des données relatives à des condamnations pénales.'] },
            'En dehors de ces cas, la désignation n’est pas obligatoire. La CNIL l’encourage.',
          ],
        },
        {
          title: 'Ce que recouvre la « grande échelle »',
          body: [
            'Le RGPD ne fixe aucun seuil chiffré. Les lignes directrices européennes invitent à tenir compte de quatre critères :',
            { list: ['le nombre de personnes concernées ;', 'le volume de données traitées ;', 'la durée du traitement ;', 'son étendue géographique.'] },
            'Une PME peut donc être concernée si son activité consiste à traiter des données de santé pour un grand nombre de personnes.',
          ],
        },
        {
          title: 'Le rôle du DPO',
          body: [
            { list: ['Il informe et conseille l’entreprise et ses salariés.', 'Il contrôle le respect du RGPD.', 'Il donne son avis sur les analyses d’impact.', 'Il est l’interlocuteur de la CNIL et des personnes qui exercent leurs droits.'] },
            'Le DPO rend compte au plus haut niveau de la direction. Il ne reçoit pas d’instruction sur l’exercice de ses missions et ne doit pas se trouver en conflit d’intérêts. L’entreprise reste responsable de sa conformité : le DPO n’en répond pas personnellement.',
          ],
        },
        {
          title: 'DPO interne ou externalisé',
          body: [
            'Le RGPD laisse le choix entre un salarié et un prestataire lié par un contrat de service. Dans une petite structure, un salarié cumule souvent la fonction avec un autre poste, ce qui peut créer un conflit d’intérêts s’il décide lui-même des traitements. Un DPO externalisé évite cette difficulté.',
          ],
        },
        {
          title: 'Déclarer le DPO à la CNIL',
          body: [
            'Vous désignez votre DPO en ligne sur le site de la CNIL, puis vous publiez ses coordonnées, par exemple dans votre politique de confidentialité.',
          ],
        },
      ],
      sources: [
        { label: 'CNIL, Le délégué à la protection des données : est-ce obligatoire ?', href: 'https://www.cnil.fr/fr/cnil-direct/question/reglement-europeen-le-delegue-la-protection-des-donnees-cest-obligatoire' },
        { label: 'Groupe de travail « Article 29 », lignes directrices concernant les délégués à la protection des données (WP 243)', href: 'https://www.cnil.fr/sites/cnil/files/atoms/files/wp243rev01_fr.pdf' },
        { label: 'CNIL, Désignez en ligne votre délégué à la protection des données', href: 'https://www.cnil.fr/fr/designez-en-ligne-votre-delegue-la-protection-des-donnees-aupres-de-la-cnil' },
        { label: 'CNIL, RGPD, chapitre IV (articles 37 à 39)', href: 'https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4' },
      ],
      related: 'Voir l’offre de DPO externalisé',
    },
    en: {
      title: 'Is a DPO mandatory for your organisation?',
      description: 'The three cases in which the GDPR requires a data protection officer, what “large scale” means, and how to choose between an internal and an outsourced DPO.',
      intro: 'The data protection officer (DPO) advises the company and monitors compliance with the GDPR. Designating one is mandatory in three cases and optional in all others.',
      sections: [
        {
          title: 'The three cases in which designation is mandatory',
          body: [
            { list: ['Public authorities and bodies.', 'Organisations whose core activities consist of regular and systematic monitoring of individuals on a large scale. The CNIL, the French data protection authority, gives as examples insurers and banks for their customer files, and telephone operators.', 'Organisations that process sensitive data (health, biometric or genetic data) or data relating to criminal convictions on a large scale.'] },
            'Outside these cases, designation is not mandatory. The CNIL encourages it.',
          ],
        },
        {
          title: 'What “large scale” means',
          body: [
            'The GDPR does not set any numerical threshold. The European guidelines recommend taking four criteria into account:',
            { list: ['the number of individuals concerned;', 'the volume of data processed;', 'the duration of the processing;', 'its geographical extent.'] },
            'An SME may therefore be concerned if its business involves processing health data about a large number of people.',
          ],
        },
        {
          title: 'The role of the DPO',
          body: [
            { list: ['Informing and advising the company and its employees.', 'Monitoring compliance with the GDPR.', 'Giving an opinion on impact assessments.', 'Acting as the contact point for the CNIL and for individuals exercising their rights.'] },
            'The DPO reports to the highest level of management, receives no instructions on how to carry out these tasks and must not have a conflict of interests. The company remains responsible for its own compliance: the DPO is not personally liable for it.',
          ],
        },
        {
          title: 'Internal or outsourced DPO',
          body: [
            'The GDPR leaves the choice between an employee and a provider bound by a service contract. In a small organisation, an employee often combines this role with another position, which can create a conflict of interests if that person also decides how data is processed. An outsourced DPO avoids this difficulty.',
          ],
        },
        {
          title: 'Registering the DPO with the CNIL',
          body: [
            'In France, you designate your DPO online on the CNIL website, then you publish the DPO’s contact details, for example in your privacy policy.',
          ],
        },
      ],
      sources: [
        { label: 'CNIL, Le délégué à la protection des données : est-ce obligatoire ? (in French)', href: 'https://www.cnil.fr/fr/cnil-direct/question/reglement-europeen-le-delegue-la-protection-des-donnees-cest-obligatoire' },
        { label: 'Article 29 Working Party, Guidelines on Data Protection Officers (WP 243)', href: 'https://ec.europa.eu/newsroom/article29/items/612048/en' },
        { label: 'CNIL, Désignez en ligne votre délégué à la protection des données (in French)', href: 'https://www.cnil.fr/fr/designez-en-ligne-votre-delegue-la-protection-des-donnees-aupres-de-la-cnil' },
        { label: 'GDPR, Chapter IV (Articles 37 to 39), on EUR-Lex', href: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679' },
      ],
      related: 'See the outsourced DPO service',
    },
    es: {
      title: '¿Cuándo es obligatorio designar un DPO?',
      description: 'Los tres casos en los que el RGPD exige un delegado de protección de datos, qué significa «a gran escala» y cómo elegir entre un DPO interno y uno externo.',
      intro: 'El delegado de protección de datos (DPO) asesora a la empresa y supervisa el cumplimiento del RGPD. Su designación es obligatoria en tres casos y voluntaria en los demás.',
      sections: [
        {
          title: 'Los tres casos de designación obligatoria',
          body: [
            { list: ['Las autoridades y los organismos públicos.', 'Las organizaciones cuya actividad principal consiste en un seguimiento regular y sistemático de personas a gran escala. La CNIL, la autoridad francesa de protección de datos, cita como ejemplo a las aseguradoras y los bancos por sus ficheros de clientes, así como a los operadores telefónicos.', 'Las organizaciones que tratan a gran escala datos sensibles (salud, datos biométricos o genéticos) o datos relativos a condenas penales.'] },
            'Fuera de estos casos, la designación no es obligatoria. La CNIL la recomienda.',
          ],
        },
        {
          title: 'Qué significa «a gran escala»',
          body: [
            'El RGPD no fija ningún umbral numérico. Las directrices europeas recomiendan tener en cuenta cuatro criterios:',
            { list: ['el número de personas afectadas;', 'el volumen de datos tratados;', 'la duración del tratamiento;', 'su alcance geográfico.'] },
            'Por tanto, una pyme puede verse afectada si su actividad consiste en tratar datos de salud de un gran número de personas.',
          ],
        },
        {
          title: 'La función del DPO',
          body: [
            { list: ['Informa y asesora a la empresa y a sus empleados.', 'Supervisa el cumplimiento del RGPD.', 'Da su opinión sobre las evaluaciones de impacto.', 'Es el interlocutor de la CNIL y de las personas que ejercen sus derechos.'] },
            'El DPO rinde cuentas al más alto nivel de la dirección. No recibe instrucciones sobre el ejercicio de sus funciones y no debe encontrarse en situación de conflicto de intereses. La empresa sigue siendo responsable de su cumplimiento: el DPO no responde de él personalmente.',
          ],
        },
        {
          title: 'DPO interno o externo',
          body: [
            'El RGPD permite elegir entre un empleado y un proveedor vinculado por un contrato de servicios. En una estructura pequeña, un empleado suele compaginar esta función con otro puesto, lo que puede crear un conflicto de intereses si también decide sobre los tratamientos. Un DPO externo evita esta dificultad.',
          ],
        },
        {
          title: 'Declarar el DPO ante la CNIL',
          body: [
            'En Francia, usted designa a su DPO en línea en el sitio web de la CNIL y después publica sus datos de contacto, por ejemplo en su política de privacidad.',
          ],
        },
      ],
      sources: [
        { label: 'CNIL, Le délégué à la protection des données : est-ce obligatoire ? (en francés)', href: 'https://www.cnil.fr/fr/cnil-direct/question/reglement-europeen-le-delegue-la-protection-des-donnees-cest-obligatoire' },
        { label: 'Grupo de Trabajo del Artículo 29, Directrices sobre los delegados de protección de datos (WP 243)', href: 'https://ec.europa.eu/newsroom/article29/items/612048/en' },
        { label: 'CNIL, Désignez en ligne votre délégué à la protection des données (en francés)', href: 'https://www.cnil.fr/fr/designez-en-ligne-votre-delegue-la-protection-des-donnees-aupres-de-la-cnil' },
        { label: 'RGPD, capítulo IV (artículos 37 a 39), en EUR-Lex', href: 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679' },
      ],
      related: 'Ver el servicio de DPO externo',
    },
  },
];

// Dernière partie de l'adresse du guide : /guides/dpo-obligatoire → dpo-obligatoire
export const slugOf = (guide, lang) => pathFor(guide.page, lang).split('/').pop();
export const guideBySlug = (slug, lang) => GUIDES.find((g) => slugOf(g, lang) === slug);
