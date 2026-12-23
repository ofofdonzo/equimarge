# Equimarge

Site et application d'Equimarge, conseil en conformité pour les PME : mise en conformité RGPD (forfait), DPO externalisé (abonnement), conformité IA (AI Act) et anti-blanchiment.

- **Accueil** : présentation et formules.
- **Mon espace** (`/tableau-de-bord`) : quatre onglets. **Accueil** liste ce que le client doit faire maintenant (questions en attente, messages non lus, devis à examiner, auto-diagnostic à terminer). **Mes demandes**, **Mon dossier** et **Mon compte** sont décrits ci-dessous.
- **Mes demandes** (`/tableau-de-bord/demandes`) : le client y retrouve chaque demande envoyée depuis son compte, avec son état (reçue, en cours d'étude, devis envoyé, acceptée), et peut en faire une nouvelle.
- **Mon dossier** (`/tableau-de-bord/conformite`) : sans mission, le client y fait l'auto-diagnostic gratuit (44 questions sur six domaines). Pendant une mission, quatre onglets : Questions (vos demandes d'informations, et son auto-diagnostic), Documents à déposer, Livrables (fichiers, plan d'action, registre et risques en lecture seule, export Excel) et Messages. L'adresse `?onglet=questions|documents|livrables|messages` ouvre directement un onglet. Les questions de l'auto-diagnostic se modifient dans `lib/conformite.mjs`, et leurs traductions dans `lib/texts/espace/en.mjs` et `es.mjs`.
- **Dossiers clients** (`/admin/clients`, administrateur) : la liste de tous les dossiers (missions, auto-diagnostics, terminés) et, pour chacun, une fiche où vous réalisez la mission : demandes d'informations, documents et livrables, auto-diagnostic, plan d'action, registre, risques. Un dossier s'ouvre depuis une demande (bouton « Ouvrir un dossier client », automatique quand elle passe en « Gagnée ») ou avec « Nouveau dossier ». Le client y accède en créant son espace avec l'e-mail du dossier (bouton « Inviter le client »).
- **Offres** (`/offres`), **Auto-diagnostic gratuit** (`/auto-diagnostic`), **Guides** et **Contact** (`/contact`) : le site public, consacré à la conformité des PME (RGPD, DPO externalisé, AI Act, anti-blanchiment). La page Contact porte le seul formulaire de demande de devis ; les offres se modifient dans `components/offers.js` (`PRESTATIONS`).
- **Trois langues** : le site public et l'espace client existent en français, en anglais (`/en`) et en espagnol (`/es`), voir « Langues » ci-dessous. Le poste de travail et l'application iPhone sont en français.
- **Poste de travail** (`/admin`) : réservé à vous. Vous y arrivez directement en vous connectant ; le lien « Voir l'espace client » montre ce que voient vos clients. S'installe comme une appli sur l'iPhone ou l'ordinateur. Les demandes arrivent en direct (son, compteur dans l'onglet) et une notification vous prévient même appli fermée. Pour chacune : réponse e-mail préparée en un clic, appel, statut, montant du devis, prochaine relance datée, notes privées, et « Copier pour Claude » pour préparer la réponse avec Claude. En bas, vos agents IA et leurs horaires. Les montants et les notes sont dans des tables à part que le client ne voit jamais.
- **Agenda** (`/admin/agenda`, administrateur) : ce qui est en retard, puis les sept prochains jours. Il réunit les relances des demandes en cours, les réponses attendues des clients et les actions des plans d'action qui ont une échéance.
- **Mentions légales**, **Conditions générales** et **Confidentialité** : remplies pour une SASU en cours de constitution ; à compléter après l'immatriculation (voir l'étape 7).

Technique : Next.js 16 (site), Supabase (comptes et base de données, offre gratuite), Netlify (hébergement, offre gratuite).

## Langues

Le visiteur choisit sa langue dans l'en-tête (ou le menu du téléphone) et en bas de page. Les adresses françaises n'ont pas changé ; chaque page publique annonce ses deux traductions à Google. L'espace client est à `/tableau-de-bord`, `/en/dashboard` et `/es/panel`, avec le même compte et le même dossier dans les trois langues.

- **Textes des pages** : `lib/texts/fr.mjs`, `en.mjs` et `es.mjs`. Les trois fichiers ont la même structure : une phrase modifiée en français se modifie aussi dans les deux autres. `npm test` signale une traduction oubliée, mais pas une traduction devenue inexacte.
- **Espace client** : `lib/texts/espace/fr.mjs`, `en.mjs` et `es.mjs`, avec la même règle. Les questions de l'auto-diagnostic, les domaines, les statuts et les bases légales sont en français dans `lib/conformite.mjs` et traduits dans `en.mjs` et `es.mjs` (`questions` et `labels`).
- **Offres, secteurs et effectifs** : en français dans `components/offers.js`, traduits dans `lib/texts/en.mjs` et `es.mjs`.
- **Guides** : les trois versions sont côte à côte dans `lib/guides.js`.
- **Assistance et pages légales** : une page par langue, dans `app/(fr)`, `app/en` et `app/es`. Les traductions précisent que la version française fait foi.
- **Nouvelle page** : ajoutez ses trois adresses dans `lib/i18n.mjs`, puis son `page.jsx` dans `app/(fr)`, `app/en` et `app/es`. Une page de l'espace client doit aussi être couverte par la liste `matcher` de `middleware.js`, qui la réserve aux clients connectés.

Une demande de devis envoyée depuis le site anglais ou espagnol est enregistrée en français (offres, secteur, effectif) ; la première ligne de son message indique la langue du visiteur. De même, l'espace client enregistre toujours les statuts et les réponses en français : seul l'affichage est traduit, y compris dans le classeur Excel que le client télécharge. Ce que vous écrivez dans un dossier (questions, actions, messages, noms de documents) s'affiche tel quel : écrivez dans la langue du client.

## Sauvegarder

L'offre gratuite de Supabase ne sauvegarde rien, et les offres payantes ne sauvegardent pas les fichiers déposés. Une fois par semaine, ouvrez `/admin` sur un ordinateur et cliquez **Tout sauvegarder** : une archive ZIP datée se télécharge, avec un fichier JSON par table, un classeur Excel, les documents rangés par client et `restaurer.sql`. Le poste de travail affiche la date de la dernière sauvegarde faite sur l'appareil et un rappel au-delà de 7 jours. Si une table ou un fichier n'a pas pu être lu, c'est écrit à l'écran et dans `LISEZ-MOI.txt`, qui donne aussi la marche à suivre pour restaurer. Les comptes de connexion ne sont pas inclus. L'archive contient des données personnelles : rangez-la sur un disque chiffré, jamais dans ce dépôt (il est public). Les tables sauvegardées sont listées dans `lib/sauvegarde.mjs`.

## Mise en ligne, pas à pas

Comptez une heure. Tout se fait depuis un navigateur, sur ordinateur de préférence.

### 1. Base de données (Supabase)
1. Créez un compte sur supabase.com, puis **New project**. Nom : `equimarge`. Région : **Europe (Paris ou Frankfurt)** pour le RGPD. Notez le mot de passe de la base.
2. Menu **SQL Editor** > **New query** : collez tout le contenu de `supabase/schema.sql`, cliquez **Run**.
3. Menu **Project Settings** > **API** : notez la **Project URL** et la clé **anon public**.

### 2. Code (GitHub)
1. Créez un compte sur github.com et un dépôt **privé** vide nommé `equimarge`.
2. Donnez-moi le nom du dépôt (ex. `votre-pseudo/equimarge`) : j'y envoie le code. Ou importez les fichiers vous-même.

### 3. Hébergement (Netlify)
1. Créez un compte sur netlify.com **avec votre compte GitHub**.
2. **Add new site** > **Import an existing project** > GitHub > choisissez `equimarge`. Les réglages de build sont lus dans `netlify.toml`.
3. L'adresse et la clé publique Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) sont déjà dans `netlify.toml` : rien à saisir. Pour un autre projet Supabase, remplacez-les dans ce fichier. Les clés **secrètes** (service_role, VAPID, Resend, WEBHOOK_SECRET) ne vont jamais dans le dépôt, seulement dans **Site configuration** > **Environment variables**.
4. **Deploy**. Après 1 à 2 minutes, le site est en ligne sur une adresse `xxx.netlify.app`.

### 4. Relier Supabase au site
Dans Supabase > **Authentication** > **URL Configuration** :
- **Site URL** : l'adresse du site (Netlify, puis `https://equimarge.fr` une fois le domaine branché).
- **Redirect URLs** : ajoutez `https://VOTRE-ADRESSE/auth/callback`.

### 5. Vous déclarer administrateur
1. Sur le site, créez votre compte avec l'adresse de contact (`CONTACT_EMAIL` dans `lib/contact.js`) et confirmez l'e-mail.
2. Dans Supabase > SQL Editor, exécutez (en remplaçant l'adresse) :
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'votre.adresse@exemple.fr';
   ```
3. Reconnectez-vous : un bouton **Voir les demandes de diagnostic** apparaît dans votre espace.

### 6. Nom de domaine equimarge.fr
Le domaine n'est pas encore enregistré : tant qu'il ne l'est pas, aucune adresse @equimarge.fr ne reçoit de message, et le site affiche l'adresse de `lib/contact.js`. Après l'achat du domaine et la création d'une boîte (contact@equimarge.fr), changez `CONTACT_EMAIL` dans ce fichier : tout le site et l'application suivent.
Dans Netlify > site > **Domain management**, ajoutez `equimarge.fr`, définissez-le comme **domaine principal** et suivez les instructions DNS chez votre registraire (OVH, Gandi…). Mettez ensuite à jour l'étape 4, puis relancez un déploiement (**Deploys** > **Trigger deploy**) : l'adresse du site utilisée par Google (plan du site, liens canoniques) est fixée au moment du déploiement.

### 7. Avant d'ouvrir au public
- Après l'immatriculation de la SASU, complétez `app/(fr)/mentions-legales/page.jsx` et `app/(fr)/confidentialite/page.jsx`, ainsi que leurs traductions (`app/en/legal-notice`, `app/en/privacy`, `app/es/aviso-legal`, `app/es/privacidad`) : retirez « en cours de constitution », ajoutez le SIREN, « RCS Bobigny » (greffe du siège, 1 rue du Bocage, 93450 L'Île-Saint-Denis) et le n° de TVA intracommunautaire. Le capital (2 000 €) et l'adresse du siège y figurent déjà. Retirez aussi « en cours d'immatriculation » du bas de page (`footer.status` dans les trois fichiers de `lib/texts/`).
- Faites relire `app/(fr)/conditions-generales/page.jsx` avant la première vente (prix, délais de paiement, responsabilité), et ses traductions (`app/en/terms`, `app/es/condiciones-generales`) avant de vendre à un client étranger. Si la SASU relève de la franchise en base de TVA, indiquez « TVA non applicable, art. 293 B du CGI » sur les devis et factures.
- Chaque e-mail de prospection doit dire d'où viennent les coordonnées du destinataire et lui permettre de refuser tout nouvel envoi (voir la politique de confidentialité).
- Si vous avez exécuté `supabase/schema.sql` avant une mise à jour de ce fichier, exécutez-le à nouveau (il est relançable sans perte de données). C'est nécessaire pour les dossiers clients : tant que leurs tables n'existent pas, les pages l'indiquent et rien ne s'enregistre. Le fichier crée aussi l'espace de stockage privé « dossiers » des documents (Supabase > Storage).
- La purge automatique des demandes de plus de 3 ans utilise l'extension **pg_cron**. Si l'exécution du fichier affiche « Purge automatique non programmée », activez `pg_cron` dans Supabase > **Database** > **Extensions**, puis relancez le fichier.
- Ajustez les formules, prix et domaines de conformité dans `components/offers.js`, et leurs traductions dans `lib/texts/en.mjs` et `es.mjs`.
- Supabase envoie les e-mails de confirmation avec un expéditeur générique et une limite d'envois par heure. Pour un volume réel, branchez un service d'e-mail (Supabase > Authentication > SMTP Settings, ex. Brevo, gratuit jusqu'à 300 e-mails/jour).

### 8. Activer le poste de travail
Si votre base a été créée avant cette version, exécutez à nouveau tout `supabase/schema.sql` dans Supabase > SQL Editor (relançable sans perte de données). Il ajoute la formule « Automatisation », les tables de suivi et de notes, et le temps réel. Ouvrez ensuite `/admin` et cliquez **Activer les alertes**.

### 9. Être prévenu sur votre téléphone, même appli fermée (10 minutes)
Le poste de travail s'installe comme une appli (iPhone, Android, ordinateur) et reçoit une notification à chaque nouvelle demande. La base Supabase prévient le site, qui envoie la notification (et un e-mail si vous le souhaitez).

1. **Netlify** > **Site configuration** > **Environment variables**, ajoutez :
   - `WEBHOOK_SECRET` : une longue phrase secrète de votre choix ;
   - `VAPID_PRIVATE_KEY` : la clé privée des notifications (celle qui va avec la clé publique de `lib/push.js` ; pour en générer une nouvelle paire : `npx web-push generate-vapid-keys`, puis mettez la publique dans `lib/push.js`) ;
   - `SUPABASE_SERVICE_ROLE_KEY` : Supabase > **Project Settings** > **API Keys** > clé **service_role** (secrète : jamais dans le code).

   Puis **Deploys** > **Trigger deploy**.
2. **Supabase** > **SQL Editor** : exécutez `supabase/schema.sql` (étapes 7 et 8), puis rangez le secret dans le coffre-fort, avec la même phrase que `WEBHOOK_SECRET` :
   ```sql
   select vault.create_secret('VOTRE-PHRASE', 'equimarge_webhook_secret');
   ```
   (Pour la changer plus tard : `select vault.update_secret(id, 'NOUVELLE-PHRASE') from vault.secrets where name = 'equimarge_webhook_secret';`)
3. **Sur iPhone** : ouvrez `https://VOTRE-ADRESSE/admin` dans **Safari** > **Partager** > **Sur l'écran d'accueil**. Ouvrez Equimarge depuis l'icône, puis **Activer les alertes** > **Autoriser**. (Sur ordinateur ou Android, **Activer les alertes** suffit.) Faites-le sur chaque appareil à prévenir.
4. Faites une demande test sur le site : la notification arrive en quelques secondes. Un appui dessus ouvre directement la fiche.

**E-mail en plus (facultatif)** : créez un compte sur [resend.com](https://resend.com) avec l'adresse qui doit recevoir les alertes, **API Keys** > **Create API key**, puis ajoutez dans Netlify `RESEND_API_KEY` et `ALERT_EMAIL`. Une fois `equimarge.fr` vérifié dans Resend, ajoutez `ALERT_FROM=Equimarge <alertes@equimarge.fr>`.

N'ajoutez pas en plus un « Database Webhook » dans le tableau de bord Supabase : chaque alerte arriverait deux fois.

### 10. Apparaître dans Google
Le site fournit déjà tout ce que Google lit : `/sitemap.xml` (liste des pages publiques), `/robots.txt` (espaces privés exclus), titres, descriptions et image de partage. Les adresses utilisent le domaine principal du site sur Netlify (`xxx.netlify.app`, puis `equimarge.fr` après l'étape 6), ou la variable `SITE_URL` si vous la définissez. Il reste à signaler le site à Google, de préférence **après** l'étape 6 :
1. Ouvrez [Google Search Console](https://search.google.com/search-console) avec votre compte Google, puis **Ajouter une propriété**.
2. Deux façons de prouver que le site est à vous :
   - **Domaine** (recommandé, avec `equimarge.fr`) : copiez l'enregistrement TXT proposé et ajoutez-le dans la zone DNS de votre registraire, puis cliquez **Valider** (quelques minutes à quelques heures).
   - **Préfixe d'URL** (avec l'adresse Netlify) : méthode **Balise HTML**. Copiez uniquement la valeur de `content="…"`, ajoutez-la dans Netlify > **Site configuration** > **Environment variables** sous le nom `GOOGLE_SITE_VERIFICATION`, relancez un déploiement (**Deploys** > **Trigger deploy**), puis cliquez **Valider**.
3. Menu **Sitemaps** : saisissez `sitemap.xml` et cliquez **Envoyer**.
4. Menu **Inspection de l'URL** : collez l'adresse de l'accueil, puis **Demander l'indexation**.
5. Comptez quelques jours à deux semaines. Au début, le site sort surtout sur une recherche de son nom (« Equimarge ») ; les recherches générales viennent avec le temps et les liens vers le site.
6. (Facultatif) [Bing Webmaster Tools](https://www.bing.com/webmasters) : **Importer depuis Google Search Console**. Bing alimente aussi DuckDuckGo et Ecosia.

Pour être trouvé plus vite, créez des liens vers le site : fiche Google Business Profile, page LinkedIn, annuaires professionnels, signature e-mail.
