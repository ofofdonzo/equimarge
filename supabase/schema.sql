-- Equimarge : base de données
-- À coller dans Supabase > SQL Editor > New query, puis "Run".
-- Le fichier est relançable sans perte de données : relancez-le après chaque mise à jour.
-- Dans les règles d'accès, auth.uid() et is_admin() sont écrits « (select …) » : la base les calcule une fois
-- par requête au lieu d'une fois par ligne.

-- 1. Administrateurs (vous)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "admins lisent leur ligne" on public.admins;
create policy "admins lisent leur ligne" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- 2. Produits et prestations de chaque client
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null default '',
  price numeric(12,2) not null default 0 check (price >= 0),
  cost numeric(12,2) not null default 0 check (cost >= 0),
  quantity numeric(12,2) not null default 0 check (quantity >= 0),
  created_at timestamptz not null default now()
);
create index if not exists products_user_idx on public.products(user_id);
alter table public.products enable row level security;

alter table public.products drop constraint if exists products_name_length;
alter table public.products add constraint products_name_length check (char_length(name) <= 200);

-- 500 lignes au plus par client
create or replace function public.limit_products()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.products where user_id = new.user_id) >= 500 then
    raise exception 'limite_de_lignes' using hint = '500 lignes au maximum par compte';
  end if;
  return new;
end;
$$;
drop trigger if exists products_limit on public.products;
create trigger products_limit before insert on public.products
  for each row execute function public.limit_products();

drop policy if exists "chacun gère ses produits" on public.products;
create policy "chacun gère ses produits" on public.products
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 3. Paramètres de chaque client (charges fixes, nom d'entreprise)
create table if not exists public.settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  company text not null default '',
  fixed_costs numeric(12,2) not null default 0 check (fixed_costs >= 0),
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;

alter table public.settings drop constraint if exists settings_company_length;
alter table public.settings add constraint settings_company_length check (char_length(company) <= 200);

drop policy if exists "chacun gère ses paramètres" on public.settings;
create policy "chacun gère ses paramètres" on public.settings
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 4. Demandes de diagnostic
create table if not exists public.diagnostic_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  offer text not null check (offer in ('Flash','Essentiel','Complet','Conformité','Automatisation')),
  company text not null check (char_length(company) between 1 and 200),
  siren text check (siren is null or siren ~ '^[0-9]{9}$'),
  sector text,
  revenue_band text,
  contact_name text not null check (char_length(contact_name) between 1 and 200),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text,
  availability text,
  message text check (message is null or char_length(message) <= 4000),
  consent boolean not null check (consent = true),
  status text not null default 'Nouvelle' check (status in ('Nouvelle','Contactée','Devis envoyé','Gagnée','Perdue')),
  created_at timestamptz not null default now()
);
create index if not exists diag_created_idx on public.diagnostic_requests(created_at desc);

-- Demandes de devis conformité (offer = 'Conformité') ou automatisation (offer = 'Automatisation')
-- et domaines ou étages choisis.
-- Ces lignes mettent aussi à jour une base créée avec une version précédente de ce fichier.
alter table public.diagnostic_requests add column if not exists topics text[];
alter table public.diagnostic_requests drop constraint if exists diagnostic_requests_offer_check;
alter table public.diagnostic_requests add constraint diagnostic_requests_offer_check
  check (offer in ('Flash','Essentiel','Complet','Conformité','Automatisation'));
alter table public.diagnostic_requests drop constraint if exists diagnostic_requests_topics_check;
alter table public.diagnostic_requests add constraint diagnostic_requests_topics_check
  check (topics is null or (cardinality(topics) between 1 and 10 and char_length(array_to_string(topics, ',')) <= 500));
alter table public.diagnostic_requests enable row level security;

-- Date du dernier échange : point de départ de la durée de conservation (3 ans, voir la politique de confidentialité)
alter table public.diagnostic_requests add column if not exists last_contact_at timestamptz not null default now();
create index if not exists diag_email_idx on public.diagnostic_requests(lower(email), created_at desc);
create index if not exists diag_last_contact_idx on public.diagnostic_requests(last_contact_at);
create index if not exists diag_user_idx on public.diagnostic_requests(user_id);

-- Anti-spam : au plus 3 demandes par heure pour un même e-mail et 30 par heure au total.
-- Les dates sont imposées par la base, pour qu'un envoi ne puisse pas se dater dans le passé.
create or replace function public.check_request_rate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.created_at := now();
  new.last_contact_at := now();
  if (select count(*) from public.diagnostic_requests
        where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.diagnostic_requests
        where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'trop_de_demandes' using hint = 'Réessayez dans une heure';
  end if;
  return new;
end;
$$;
drop trigger if exists diag_rate_limit on public.diagnostic_requests;
create trigger diag_rate_limit before insert on public.diagnostic_requests
  for each row execute function public.check_request_rate();

-- Chaque changement de statut par l'administrateur compte comme un échange
create or replace function public.touch_last_contact()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    new.last_contact_at := now();
  end if;
  return new;
end;
$$;
drop trigger if exists diag_touch on public.diagnostic_requests;
create trigger diag_touch before update on public.diagnostic_requests
  for each row execute function public.touch_last_contact();

-- Tout le monde (même sans compte) peut envoyer une demande
drop policy if exists "envoyer une demande" on public.diagnostic_requests;
create policy "envoyer une demande" on public.diagnostic_requests
  for insert to anon, authenticated
  with check (
    (user_id is null or user_id = (select auth.uid()))
    and status = 'Nouvelle'
    and coalesce(char_length(sector), 0) <= 100
    and coalesce(char_length(revenue_band), 0) <= 100
    and coalesce(char_length(phone), 0) <= 40
    and coalesce(char_length(availability), 0) <= 200
    and char_length(email) <= 320
  );

-- Un client connecté voit ses propres demandes
drop policy if exists "voir ses demandes" on public.diagnostic_requests;
create policy "voir ses demandes" on public.diagnostic_requests
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Seul l'administrateur change le statut
drop policy if exists "admin met à jour" on public.diagnostic_requests;
create policy "admin met à jour" on public.diagnostic_requests
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Seul l'administrateur supprime une demande (droit à l'effacement)
drop policy if exists "admin supprime" on public.diagnostic_requests;
create policy "admin supprime" on public.diagnostic_requests
  for delete to authenticated using ((select public.is_admin()));

-- Purge automatique des demandes sans échange depuis 3 ans
create or replace function public.purge_old_requests()
returns integer
language sql
security definer
set search_path = public
as $$
  with d as (
    delete from public.diagnostic_requests where last_contact_at < now() - interval '3 years' returning 1
  )
  select count(*)::integer from d;
$$;
revoke all on function public.purge_old_requests() from public, anon, authenticated;

-- Lancement chaque nuit à 3 h (UTC) grâce à l'extension pg_cron de Supabase.
-- Si l'extension ne peut pas être activée, un avertissement s'affiche : activez « pg_cron » dans
-- Supabase > Database > Extensions, puis relancez ce fichier.
do $$
begin
  create extension if not exists pg_cron;
  perform cron.schedule('purge-demandes', '0 3 * * *', 'select public.purge_old_requests()');
exception when others then
  raise warning 'Purge automatique non programmée (%). Activez pg_cron puis relancez ce fichier.', sqlerrm;
end;
$$;

-- 5. Poste de travail de l'administrateur : suivi interne et notes.
-- Tables séparées : le client qui voit sa demande ne voit jamais le montant du devis ni vos notes.
create table if not exists public.request_tracking (
  request_id uuid primary key references public.diagnostic_requests(id) on delete cascade,
  amount numeric(12,2) check (amount is null or amount >= 0),
  next_action text check (next_action is null or char_length(next_action) <= 300),
  next_action_at date,
  updated_at timestamptz not null default now()
);
alter table public.request_tracking enable row level security;
drop policy if exists "admin gère le suivi" on public.request_tracking;
create policy "admin gère le suivi" on public.request_tracking
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create table if not exists public.request_notes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.diagnostic_requests(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists notes_request_idx on public.request_notes(request_id, created_at desc);
alter table public.request_notes enable row level security;
drop policy if exists "admin gère les notes" on public.request_notes;
create policy "admin gère les notes" on public.request_notes
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- 6. Temps réel : les nouvelles demandes apparaissent dans le poste de travail sans recharger la page.
-- (Seul l'administrateur les reçoit : le temps réel respecte les règles d'accès ci-dessus.)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'diagnostic_requests'
     ) then
    alter publication supabase_realtime add table public.diagnostic_requests;
  end if;
end $$;

-- 7. Notifications sur téléphone et ordinateur (appareils abonnés aux alertes du poste de travail).
-- Réservé à l'administrateur ; le serveur les lit avec la clé « service_role » pour envoyer les alertes.
create table if not exists public.push_subscriptions (
  endpoint text primary key check (char_length(endpoint) <= 1000),
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  device text check (device is null or char_length(device) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "admin gère ses appareils" on public.push_subscriptions;
create policy "admin gère ses appareils" on public.push_subscriptions
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- 8. Alerte immédiate à chaque nouvelle demande : la base appelle /api/alerte-demande du site,
-- qui envoie la notification (et l'e-mail si Resend est configuré).
-- Le secret partagé est rangé dans le coffre-fort de Supabase (Vault), jamais dans ce fichier :
--   select vault.create_secret('LA-MÊME-PHRASE-QUE-WEBHOOK_SECRET-DANS-NETLIFY', 'equimarge_webhook_secret');
-- Sans ce secret, le déclencheur ne fait rien (la demande est toujours enregistrée).
-- N'utilisez pas en plus un « Database Webhook » du tableau de bord : vous recevriez chaque alerte deux fois.
create extension if not exists pg_net with schema extensions;

create or replace function public.alerte_nouvelle_demande()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  secret text;
begin
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'equimarge_webhook_secret' limit 1;
  if secret is not null then
    perform net.http_post(
      url := 'https://equimarge.netlify.app/api/alerte-demande',
      body := jsonb_build_object('type', 'INSERT', 'table', 'diagnostic_requests', 'record', to_jsonb(new)),
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-webhook-secret', secret),
      timeout_milliseconds := 5000
    );
  end if;
  return new;
exception when others then
  -- Une alerte en panne ne doit jamais empêcher un client d'envoyer sa demande.
  return new;
end;
$$;
revoke all on function public.alerte_nouvelle_demande() from public, anon, authenticated;

drop trigger if exists alerte_nouvelle_demande on public.diagnostic_requests;
create trigger alerte_nouvelle_demande
  after insert on public.diagnostic_requests
  for each row execute function public.alerte_nouvelle_demande();

-- 9. Dossiers clients : un dossier par entreprise, partagé entre l'administrateur, qui réalise la mission,
-- et le client, qui répond à l'auto-diagnostic et aux demandes d'informations et dépose ses documents.
-- Le client accède à son dossier avec son compte : client_id, ou rattachement automatique par son e-mail
-- confirmé quand l'administrateur a ouvert le dossier avant la création du compte.
-- Les clés de domaine et de question correspondent à lib/conformite.mjs.

create table if not exists public.dossiers (
  id uuid primary key default gen_random_uuid(),
  company text not null default '' check (char_length(company) <= 200),
  contact_name text not null default '' check (char_length(contact_name) <= 200),
  email text not null default '' check (char_length(email) <= 320),
  client_id uuid unique references auth.users(id) on delete set null,
  offer text not null default '' check (char_length(offer) <= 120),
  status text not null default 'Auto-diagnostic' check (status in ('Auto-diagnostic','En cours','Terminé','Suspendu')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists dossiers_email_idx on public.dossiers(lower(email));
alter table public.dossiers enable row level security;
-- Une seule règle par opération : lecture pour l'administrateur et le client du dossier, écriture pour l'administrateur
drop policy if exists "admin gère les dossiers" on public.dossiers;
drop policy if exists "client voit son dossier" on public.dossiers;
drop policy if exists "dossiers : lecture" on public.dossiers;
create policy "dossiers : lecture" on public.dossiers
  for select to authenticated using (client_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "dossiers : admin ajoute" on public.dossiers;
create policy "dossiers : admin ajoute" on public.dossiers
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "dossiers : admin modifie" on public.dossiers;
create policy "dossiers : admin modifie" on public.dossiers
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "dossiers : admin supprime" on public.dossiers;
create policy "dossiers : admin supprime" on public.dossiers
  for delete to authenticated using ((select public.is_admin()));

create or replace function public.touch_dossier()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists dossiers_touch on public.dossiers;
create trigger dossiers_touch before update on public.dossiers
  for each row execute function public.touch_dossier();

-- Demande d'origine du dossier (bouton « Ouvrir le dossier » du poste de travail)
alter table public.diagnostic_requests add column if not exists dossier_id uuid references public.dossiers(id) on delete set null;
create index if not exists diag_dossier_idx on public.diagnostic_requests(dossier_id);

-- Un visiteur ne rattache pas lui-même sa demande à un dossier : seul le poste de travail le fait
-- (cette version de la règle remplace celle définie plus haut, avant l'ajout de la colonne)
drop policy if exists "envoyer une demande" on public.diagnostic_requests;
create policy "envoyer une demande" on public.diagnostic_requests
  for insert to anon, authenticated
  with check (
    (user_id is null or user_id = (select auth.uid()))
    and status = 'Nouvelle'
    and dossier_id is null
    and coalesce(char_length(sector), 0) <= 100
    and coalesce(char_length(revenue_band), 0) <= 100
    and coalesce(char_length(phone), 0) <= 40
    and coalesce(char_length(availability), 0) <= 200
    and char_length(email) <= 320
  );

create or replace function public.can_access_dossier(d uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.is_admin() or exists (select 1 from public.dossiers where id = d and client_id = auth.uid());
$$;

-- Le client écrit dans son dossier (documents, messages) seulement quand une mission est ouverte :
-- un simple compte d'auto-diagnostic ne peut ni déposer de fichiers ni écrire de messages.
create or replace function public.client_can_write(d uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.dossiers where id = d and client_id = auth.uid() and status <> 'Auto-diagnostic');
$$;

-- Nombre maximal de lignes, compté par la colonne passée en 2e argument (dossier ou utilisateur)
create or replace function public.limit_rows()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
  max_rows integer := tg_argv[0]::integer;
  col text := coalesce(tg_argv[1], 'user_id');
begin
  execute format('select count(*) from public.%I where %I = $1', tg_table_name, col)
    into n using (to_jsonb(new) ->> col)::uuid;
  if n >= max_rows then
    raise exception 'limite_de_lignes' using hint = format('%s lignes au maximum', max_rows);
  end if;
  return new;
end;
$$;

-- Réponses à l'auto-diagnostic : le client et l'administrateur peuvent répondre
create table if not exists public.dossier_answers (
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  question text not null check (char_length(question) <= 60),
  answer text not null check (answer in ('oui','partiel','non','na')),
  updated_at timestamptz not null default now(),
  primary key (dossier_id, question)
);
alter table public.dossier_answers enable row level security;
drop policy if exists "dossier : réponses" on public.dossier_answers;
create policy "dossier : réponses" on public.dossier_answers
  for all to authenticated using (public.can_access_dossier(dossier_id)) with check (public.can_access_dossier(dossier_id));
drop trigger if exists dossier_answers_limit on public.dossier_answers;
create trigger dossier_answers_limit before insert on public.dossier_answers
  for each row execute function public.limit_rows('200', 'dossier_id');

-- Plan d'action, registre et risques : rédigés par l'administrateur, consultables par le client
create table if not exists public.dossier_actions (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  domain text not null check (char_length(domain) <= 30),
  title text not null default '' check (char_length(title) <= 300),
  owner text not null default '' check (char_length(owner) <= 120),
  due_date date,
  priority text not null default 'Moyenne' check (priority in ('Haute','Moyenne','Basse')),
  status text not null default 'À faire' check (status in ('À faire','En cours','Terminé')),
  source text check (source is null or char_length(source) <= 60),
  created_at timestamptz not null default now()
);
create index if not exists dossier_actions_idx on public.dossier_actions(dossier_id, created_at);

create table if not exists public.dossier_records (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  name text not null default '' check (char_length(name) <= 200),
  purpose text not null default '' check (char_length(purpose) <= 1000),
  legal_basis text not null default 'Contrat' check (legal_basis in
    ('Consentement','Contrat','Obligation légale','Sauvegarde des intérêts vitaux','Mission d’intérêt public','Intérêt légitime')),
  data_subjects text not null default '' check (char_length(data_subjects) <= 500),
  data_categories text not null default '' check (char_length(data_categories) <= 1000),
  sensitive boolean not null default false,
  recipients text not null default '' check (char_length(recipients) <= 1000),
  transfers text not null default '' check (char_length(transfers) <= 500),
  retention text not null default '' check (char_length(retention) <= 500),
  security text not null default '' check (char_length(security) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists dossier_records_idx on public.dossier_records(dossier_id, created_at);

create table if not exists public.dossier_risks (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  domain text not null check (char_length(domain) <= 30),
  title text not null default '' check (char_length(title) <= 300),
  probability smallint not null default 3 check (probability between 1 and 5),
  impact smallint not null default 3 check (impact between 1 and 5),
  measure text not null default '' check (char_length(measure) <= 1000),
  status text not null default 'Ouvert' check (status in ('Ouvert','Maîtrisé')),
  created_at timestamptz not null default now()
);
create index if not exists dossier_risks_idx on public.dossier_risks(dossier_id, created_at);

-- Demandes d'informations envoyées au client ; il y répond avec answer_info_request()
create table if not exists public.dossier_info_requests (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  title text not null default '' check (char_length(title) <= 300),
  details text not null default '' check (char_length(details) <= 2000),
  due_date date,
  status text not null default 'À fournir' check (status in ('À fournir','Fourni','Validé')),
  response text not null default '' check (char_length(response) <= 4000),
  answered_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists dossier_info_requests_idx on public.dossier_info_requests(dossier_id, created_at);

-- Documents du dossier : déposés par le client (« Client ») ou livrés par Equimarge (« Livrable »).
-- Les fichiers sont dans l'espace de stockage privé « dossiers », sous <id du dossier>/<fichier>.
create table if not exists public.dossier_documents (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  info_request_id uuid references public.dossier_info_requests(id) on delete set null,
  kind text not null default 'Client' check (kind in ('Client','Livrable')),
  name text not null check (char_length(name) between 1 and 200),
  path text not null unique check (char_length(path) <= 500),
  size bigint not null default 0 check (size between 0 and 10485760),
  uploaded_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists dossier_documents_idx on public.dossier_documents(dossier_id, created_at);
create index if not exists dossier_documents_request_idx on public.dossier_documents(info_request_id);
create index if not exists dossier_documents_uploader_idx on public.dossier_documents(uploaded_by);

-- Lecture : administrateur ou client du dossier. Écriture : administrateur (une règle par opération).
-- Les documents ont leur propre règle d'ajout, juste après.
do $$
declare
  t text;
begin
  foreach t in array array['dossier_actions','dossier_records','dossier_risks','dossier_info_requests','dossier_documents'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "dossier : lecture" on public.%I', t);
    execute format('create policy "dossier : lecture" on public.%I for select to authenticated using (public.can_access_dossier(dossier_id))', t);
    execute format('drop policy if exists "dossier : admin écrit" on public.%I', t);
    execute format('drop policy if exists "dossier : admin ajoute" on public.%I', t);
    if t <> 'dossier_documents' then
      execute format('create policy "dossier : admin ajoute" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    end if;
    execute format('drop policy if exists "dossier : admin modifie" on public.%I', t);
    execute format('create policy "dossier : admin modifie" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('drop policy if exists "dossier : admin supprime" on public.%I', t);
    execute format('create policy "dossier : admin supprime" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
    execute format('drop trigger if exists %I on public.%I', t || '_limit', t);
    execute format('create trigger %I before insert on public.%I for each row execute function public.limit_rows(%L, %L)',
      t || '_limit', t, case when t = 'dossier_actions' then '500' else '300' end, 'dossier_id');
  end loop;
end $$;

-- Ajout d'un document : l'administrateur livre, le client dépose ses propres documents dans son dossier
-- (pendant une mission)
drop policy if exists "client dépose ses documents" on public.dossier_documents;
drop policy if exists "dossier : ajout de documents" on public.dossier_documents;
create policy "dossier : ajout de documents" on public.dossier_documents
  for insert to authenticated
  with check (
    (select public.is_admin())
    or (
      public.client_can_write(dossier_id) and kind = 'Client' and uploaded_by = (select auth.uid())
      and split_part(path, '/', 1) = dossier_id::text
    )
  );

-- Dossier du client connecté : le sien, sinon celui ouvert à son e-mail confirmé, sinon un nouveau
create or replace function public.my_dossier()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  d uuid;
  mail text;
  confirmed boolean;
begin
  if uid is null then
    return null;
  end if;
  select id into d from public.dossiers where client_id = uid;
  if d is not null then
    return d;
  end if;
  select email, email_confirmed_at is not null into mail, confirmed from auth.users where id = uid;
  if confirmed then
    update public.dossiers set client_id = uid
      where id = (select id from public.dossiers where client_id is null and lower(email) = lower(mail) order by created_at limit 1)
      returning id into d;
    if d is not null then
      return d;
    end if;
  end if;
  insert into public.dossiers (client_id, email, company)
    values (uid, coalesce(mail, ''), coalesce((select company from public.settings where user_id = uid), ''))
    returning id into d;
  return d;
end;
$$;

-- Ouvre (ou retrouve) le dossier d'une demande : même compte, sinon même e-mail, sinon nouveau dossier.
-- Le rapprochement par e-mail ne vise que les dossiers sans client : l'e-mail du formulaire est libre,
-- il ne doit pas suffire à ranger une demande dans le dossier d'un autre client.
create or replace function public.open_dossier_from_request(r uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.diagnostic_requests;
  d uuid;
begin
  if not public.is_admin() then
    raise exception 'reserve_administrateur';
  end if;
  select * into req from public.diagnostic_requests where id = r;
  if not found then
    raise exception 'demande_introuvable';
  end if;
  d := req.dossier_id;
  if d is null and req.user_id is not null then
    select id into d from public.dossiers where client_id = req.user_id;
  end if;
  if d is null then
    select id into d from public.dossiers
      where client_id is null and lower(email) = lower(req.email)
      order by created_at limit 1;
  end if;
  if d is null then
    insert into public.dossiers (company, contact_name, email, client_id, offer, status)
      values (req.company, req.contact_name, req.email, req.user_id, req.offer, 'En cours')
      returning id into d;
  else
    update public.dossiers set
      status = case when status = 'Auto-diagnostic' then 'En cours' else status end,
      company = case when company = '' then req.company else company end,
      contact_name = case when contact_name = '' then req.contact_name else contact_name end,
      offer = case when offer = '' then req.offer else offer end
      where id = d;
  end if;
  update public.diagnostic_requests set dossier_id = d where id = r;
  return d;
end;
$$;

-- Réponse du client à une demande d'informations (il ne peut modifier que sa réponse)
create or replace function public.answer_info_request(i uuid, reply text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.dossier_info_requests
    set response = left(coalesce(reply, ''), 4000), status = 'Fourni', answered_at = now()
    where id = i and status <> 'Validé' and public.can_access_dossier(dossier_id);
  if not found then
    raise exception 'demande_non_modifiable';
  end if;
end;
$$;

revoke all on function public.my_dossier() from public, anon;
revoke all on function public.open_dossier_from_request(uuid) from public, anon;
revoke all on function public.answer_info_request(uuid, text) from public, anon;
grant execute on function public.my_dossier() to authenticated;
grant execute on function public.open_dossier_from_request(uuid) to authenticated;
grant execute on function public.answer_info_request(uuid, text) to authenticated;

-- Vue d'ensemble des dossiers pour le poste de travail (administrateur seulement : liste vide sinon)
create or replace function public.dossier_overview()
returns table (
  id uuid, company text, contact_name text, email text, client_id uuid, offer text, status text,
  created_at timestamptz, updated_at timestamptz, answers jsonb, open_actions integer, late_actions integer,
  infos_pending integer, infos_answered integer, client_documents integer, deliverables integer
)
language sql
security definer
set search_path = public
stable
as $$
  select d.id, d.company, d.contact_name, d.email, d.client_id, d.offer, d.status, d.created_at, d.updated_at,
    coalesce((select jsonb_object_agg(a.question, a.answer) from public.dossier_answers a where a.dossier_id = d.id), '{}'::jsonb),
    (select count(*)::integer from public.dossier_actions x where x.dossier_id = d.id and x.status <> 'Terminé'),
    (select count(*)::integer from public.dossier_actions x where x.dossier_id = d.id and x.status <> 'Terminé' and x.due_date < current_date),
    (select count(*)::integer from public.dossier_info_requests x where x.dossier_id = d.id and x.status = 'À fournir'),
    (select count(*)::integer from public.dossier_info_requests x where x.dossier_id = d.id and x.status = 'Fourni'),
    (select count(*)::integer from public.dossier_documents x where x.dossier_id = d.id and x.kind = 'Client'),
    (select count(*)::integer from public.dossier_documents x where x.dossier_id = d.id and x.kind = 'Livrable')
  from public.dossiers d
  where public.is_admin()
  order by d.updated_at desc;
$$;
revoke all on function public.dossier_overview() from public, anon;
grant execute on function public.dossier_overview() to authenticated;

-- Reprise des données de la version précédente (outils de conformité rattachés au compte, sans dossier)
do $$
begin
  if to_regclass('public.compliance_answers') is not null and to_regclass('public.compliance_actions') is not null
     and to_regclass('public.rgpd_records') is not null and to_regclass('public.compliance_risks') is not null then
    insert into public.dossiers (client_id, email, company)
      select u.id, coalesce(u.email, ''), coalesce(s.company, '')
      from auth.users u left join public.settings s on s.user_id = u.id
      where u.id in (select user_id from public.compliance_answers union select user_id from public.compliance_actions
                     union select user_id from public.rgpd_records union select user_id from public.compliance_risks)
        and not exists (select 1 from public.dossiers d where d.client_id = u.id);
    insert into public.dossier_answers (dossier_id, question, answer, updated_at)
      select d.id, a.question, a.answer, a.updated_at from public.compliance_answers a join public.dossiers d on d.client_id = a.user_id
      on conflict do nothing;
    insert into public.dossier_actions (id, dossier_id, domain, title, owner, due_date, priority, status, source, created_at)
      select a.id, d.id, a.domain, a.title, a.owner, a.due_date, a.priority, a.status, a.source, a.created_at
      from public.compliance_actions a join public.dossiers d on d.client_id = a.user_id
      on conflict do nothing;
    insert into public.dossier_records (id, dossier_id, name, purpose, legal_basis, data_subjects, data_categories, sensitive, recipients, transfers, retention, security, created_at)
      select r.id, d.id, r.name, r.purpose, r.legal_basis, r.data_subjects, r.data_categories, r.sensitive, r.recipients, r.transfers, r.retention, r.security, r.created_at
      from public.rgpd_records r join public.dossiers d on d.client_id = r.user_id
      on conflict do nothing;
    insert into public.dossier_risks (id, dossier_id, domain, title, probability, impact, measure, status, created_at)
      select k.id, d.id, k.domain, k.title, k.probability, k.impact, k.measure, k.status, k.created_at
      from public.compliance_risks k join public.dossiers d on d.client_id = k.user_id
      on conflict do nothing;
    drop table public.compliance_answers, public.compliance_actions, public.rgpd_records, public.compliance_risks;
  end if;
end $$;

-- Espace de stockage privé des documents (10 Mo par fichier) et règles d'accès aux fichiers.
-- Lecture et dépôt : administrateur ou client du dossier. Suppression : administrateur.
create or replace function public.can_access_dossier_path(p text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.dossiers d where d.id::text = split_part(p, '/', 1) and public.can_access_dossier(d.id));
$$;

-- Dépôt d'un fichier : l'administrateur dans tout dossier ; le client dans son dossier, pendant une mission,
-- et 200 fichiers au plus par dossier (protège l'espace de stockage contre un remplissage abusif).
create or replace function public.can_upload_dossier_file(p text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select case
    when public.is_admin() then exists (select 1 from public.dossiers d where d.id::text = split_part(p, '/', 1))
    else exists (select 1 from public.dossiers d where d.id::text = split_part(p, '/', 1) and public.client_can_write(d.id))
      and (select count(*) from storage.objects o
           where o.bucket_id = 'dossiers' and split_part(o.name, '/', 1) = split_part(p, '/', 1)) < 200
  end;
$$;

do $$
begin
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('dossiers', 'dossiers', false, 10485760, array[
    'application/pdf', 'image/png', 'image/jpeg', 'text/plain', 'text/csv',
    'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.oasis.opendocument.text', 'application/vnd.oasis.opendocument.spreadsheet'
  ])
  on conflict (id) do nothing;
  drop policy if exists "dossiers : lecture" on storage.objects;
  create policy "dossiers : lecture" on storage.objects
    for select to authenticated using (bucket_id = 'dossiers' and public.can_access_dossier_path(name));
  drop policy if exists "dossiers : dépôt" on storage.objects;
  create policy "dossiers : dépôt" on storage.objects
    for insert to authenticated with check (bucket_id = 'dossiers' and public.can_upload_dossier_file(name));
  drop policy if exists "dossiers : suppression" on storage.objects;
  create policy "dossiers : suppression" on storage.objects
    for delete to authenticated using (bucket_id = 'dossiers' and public.is_admin());
exception when others then
  raise warning 'Espace de stockage des documents non configuré (%). Relancez ce fichier dans Supabase.', sqlerrm;
end $$;

-- Dossiers d'auto-diagnostic dont le compte a été supprimé : effacés avec la purge de chaque nuit
create or replace function public.purge_old_requests()
returns integer
language sql
security definer
set search_path = public
as $$
  with d as (
    delete from public.diagnostic_requests where last_contact_at < now() - interval '3 years' returning 1
  ), o as (
    delete from public.dossiers x where x.status = 'Auto-diagnostic' and x.client_id is null
      and not exists (select 1 from public.dossier_documents doc where doc.dossier_id = x.id) returning 1
  )
  select ((select count(*) from d) + (select count(*) from o))::integer;
$$;
revoke all on function public.purge_old_requests() from public, anon, authenticated;

-- 11. Messagerie du dossier et application mobile

-- Messages entre le client et Equimarge, dans le dossier. L'auteur, l'origine (client ou Equimarge) et la date
-- sont fixés par la base : personne ne peut écrire au nom d'un autre ni antidater un message.
create table if not exists public.dossier_messages (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  author uuid default auth.uid() references auth.users(id) on delete set null,
  from_admin boolean not null default false,
  body text not null check (char_length(btrim(body)) between 1 and 4000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists dossier_messages_idx on public.dossier_messages(dossier_id, created_at);
create index if not exists dossier_messages_author_idx on public.dossier_messages(author);
alter table public.dossier_messages enable row level security;

drop policy if exists "messages : lecture" on public.dossier_messages;
create policy "messages : lecture" on public.dossier_messages
  for select to authenticated using (public.can_access_dossier(dossier_id));
drop policy if exists "messages : envoi" on public.dossier_messages;
create policy "messages : envoi" on public.dossier_messages
  for insert to authenticated with check ((select public.is_admin()) or public.client_can_write(dossier_id));
drop policy if exists "messages : admin supprime" on public.dossier_messages;
create policy "messages : admin supprime" on public.dossier_messages
  for delete to authenticated using ((select public.is_admin()));

-- Anti-abus : 30 messages par heure au plus pour le client d'un dossier
create or replace function public.prepare_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Refus identique pour tout dossier inaccessible, avant tout comptage
  if not (public.is_admin() or public.client_can_write(new.dossier_id)) then
    raise exception 'acces_refuse';
  end if;
  new.author := auth.uid();
  new.from_admin := public.is_admin();
  new.created_at := now();
  new.read_at := null;
  new.body := btrim(new.body);
  if not new.from_admin and (select count(*) from public.dossier_messages
      where dossier_id = new.dossier_id and not from_admin and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'trop_de_messages' using hint = 'Réessayez dans une heure';
  end if;
  return new;
end;
$$;
drop trigger if exists dossier_messages_prepare on public.dossier_messages;
create trigger dossier_messages_prepare before insert on public.dossier_messages
  for each row execute function public.prepare_message();
drop trigger if exists dossier_messages_limit on public.dossier_messages;
create trigger dossier_messages_limit before insert on public.dossier_messages
  for each row execute function public.limit_rows('2000', 'dossier_id');

-- Marque comme lus les messages reçus (ceux de l'autre partie) ; renvoie leur nombre
create or replace function public.mark_messages_read(d uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  if not public.can_access_dossier(d) then
    raise exception 'acces_refuse';
  end if;
  update public.dossier_messages set read_at = now()
    where dossier_id = d and read_at is null and from_admin = not public.is_admin();
  get diagnostics n = row_count;
  return n;
end;
$$;

-- Messages en temps réel (les règles d'accès ci-dessus s'appliquent aussi au temps réel)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'dossier_messages'
     ) then
    alter publication supabase_realtime add table public.dossier_messages;
  end if;
end $$;

-- Téléphones abonnés aux notifications de l'application (jeton Apple ou Android).
-- Chacun ne voit et ne supprime que ses appareils ; l'enregistrement passe par register_device().
create table if not exists public.device_tokens (
  token text primary key check (char_length(token) between 32 and 300 and token ~ '^[A-Za-z0-9:_-]+$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (platform in ('ios', 'android')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists device_tokens_user_idx on public.device_tokens(user_id);
alter table public.device_tokens enable row level security;
drop policy if exists "appareils : lecture" on public.device_tokens;
create policy "appareils : lecture" on public.device_tokens
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "appareils : suppression" on public.device_tokens;
create policy "appareils : suppression" on public.device_tokens
  for delete to authenticated using (user_id = (select auth.uid()));

create or replace function public.register_device(t text, p text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'connexion_requise';
  end if;
  if p is null or p not in ('ios', 'android') or t is null or char_length(t) not between 32 and 300 or t !~ '^[A-Za-z0-9:_-]+$' then
    raise exception 'appareil_invalide';
  end if;
  if not exists (select 1 from public.device_tokens where token = t and user_id = uid)
     and (select count(*) from public.device_tokens where user_id = uid) >= 10 then
    raise exception 'limite_de_lignes' using hint = '10 appareils au maximum par compte';
  end if;
  -- Un téléphone qui change de compte n'est plus rattaché qu'au dernier compte connecté
  insert into public.device_tokens (token, user_id, platform) values (t, uid, p)
    on conflict (token) do update set user_id = excluded.user_id, platform = excluded.platform, updated_at = now();
end;
$$;

-- Notifications : chaque nouvel élément du dossier prévient l'autre partie, via /api/notification du site.
-- Même secret que l'alerte des nouvelles demandes (section 8). Le contenu des messages n'est jamais envoyé :
-- seulement le type d'événement et les identifiants ; le site relit le reste dans la base.
create or replace function public.notifier_dossier()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  secret text;
  evt text;
begin
  if tg_table_name = 'dossier_messages' then
    evt := case when new.from_admin then 'message_cabinet' else 'message_client' end;
  elsif tg_table_name = 'dossier_documents' then
    evt := case when new.kind = 'Livrable' then 'livrable' else 'document_client' end;
  elsif tg_table_name = 'dossier_info_requests' then
    if tg_op = 'INSERT' then
      evt := 'demande';
    elsif new.status = 'Fourni' and old.status is distinct from 'Fourni' then
      evt := 'reponse_client';
    else
      return new;
    end if;
  else
    return new;
  end if;
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'equimarge_webhook_secret' limit 1;
  if secret is not null then
    perform net.http_post(
      url := 'https://equimarge.netlify.app/api/notification',
      body := jsonb_build_object('event', evt, 'dossier_id', new.dossier_id, 'id', new.id),
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-webhook-secret', secret),
      timeout_milliseconds := 5000
    );
  end if;
  return new;
exception when others then
  -- Une notification en panne ne doit jamais bloquer l'enregistrement.
  return new;
end;
$$;
drop trigger if exists notifier_message on public.dossier_messages;
create trigger notifier_message after insert on public.dossier_messages
  for each row execute function public.notifier_dossier();
drop trigger if exists notifier_document on public.dossier_documents;
create trigger notifier_document after insert on public.dossier_documents
  for each row execute function public.notifier_dossier();
drop trigger if exists notifier_demande on public.dossier_info_requests;
create trigger notifier_demande after insert or update of status on public.dossier_info_requests
  for each row execute function public.notifier_dossier();

-- 12. Recettes et factures fournisseurs (onglet « Recettes » de l'espace client)
-- Chaque client gère ses matières premières, ses recettes et lit ses factures fournisseurs ; personne d'autre
-- (administrateur compris) ne voit ces données. Tout est effacé avec le compte (on delete cascade).
-- Les calculs (coût matière, prix conseillé, hausses) sont dans lib/recettes.mjs.

-- Mise à jour de la colonne updated_at
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Matières premières : coût hors taxes par unité de base (kg, litre ou pièce), saisi à la main ou repris
-- d'une facture. cost_source indique l'origine du dernier coût (reportée dans l'historique des prix).
create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null default '' check (char_length(name) <= 200),
  unit text not null default 'kg' check (unit in ('kg', 'L', 'pièce')),
  unit_cost numeric(12,4) not null default 0 check (unit_cost >= 0),
  supplier text not null default '' check (char_length(supplier) <= 200),
  cost_source text not null default 'Saisie' check (cost_source in ('Saisie', 'Facture')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ingredients_user_idx on public.ingredients(user_id);
alter table public.ingredients enable row level security;
drop policy if exists "chacun gère ses matières" on public.ingredients;
create policy "chacun gère ses matières" on public.ingredients
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop trigger if exists ingredients_limit on public.ingredients;
create trigger ingredients_limit before insert on public.ingredients
  for each row execute function public.limit_rows('500', 'user_id');
drop trigger if exists ingredients_touch on public.ingredients;
create trigger ingredients_touch before update on public.ingredients
  for each row execute function public.touch_updated_at();

-- Historique des prix de chaque matière (24 derniers prix), écrit par la base à chaque changement de coût :
-- il sert aux alertes de hausse. Le client le lit mais ne peut pas l'écrire.
create table if not exists public.ingredient_prices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  unit_cost numeric(12,4) not null check (unit_cost >= 0),
  source text not null check (source in ('Saisie', 'Facture')),
  created_at timestamptz not null default now()
);
create index if not exists ingredient_prices_idx on public.ingredient_prices(ingredient_id, created_at desc);
create index if not exists ingredient_prices_user_idx on public.ingredient_prices(user_id);
alter table public.ingredient_prices enable row level security;
drop policy if exists "historique des prix : lecture" on public.ingredient_prices;
create policy "historique des prix : lecture" on public.ingredient_prices
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.record_ingredient_price()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  last_row public.ingredient_prices%rowtype;
begin
  if new.unit_cost <= 0 or (tg_op = 'UPDATE' and new.unit_cost = old.unit_cost) then
    return new;
  end if;
  select * into last_row from public.ingredient_prices
    where ingredient_id = new.id order by created_at desc limit 1;
  -- Saisie au clavier : une correction faite dans les 2 minutes remplace la valeur au lieu de s'ajouter
  if found and new.cost_source = 'Saisie' and last_row.source = 'Saisie'
     and last_row.created_at > now() - interval '2 minutes' then
    update public.ingredient_prices set unit_cost = new.unit_cost where id = last_row.id;
  else
    insert into public.ingredient_prices (user_id, ingredient_id, unit_cost, source)
      values (new.user_id, new.id, new.unit_cost, new.cost_source);
    delete from public.ingredient_prices where id in (
      select id from public.ingredient_prices where ingredient_id = new.id order by created_at desc offset 24
    );
  end if;
  return new;
end;
$$;
drop trigger if exists ingredients_price_history on public.ingredients;
create trigger ingredients_price_history after insert or update of unit_cost on public.ingredients
  for each row execute function public.record_ingredient_price();

-- Deux derniers prix de chaque matière (hausse = dernier prix comparé au précédent).
-- security_invoker : la vue applique les règles d'accès de la personne connectée.
create or replace view public.ingredient_price_changes with (security_invoker = true) as
  select ingredient_id, unit_cost, source, created_at
  from (
    select p.*, row_number() over (partition by p.ingredient_id order by p.created_at desc) as rang
    from public.ingredient_prices p
  ) x
  where rang <= 2;
revoke all on public.ingredient_price_changes from anon;

-- Recettes (produits vendus) : nombre de pièces par fournée, prix affiché TTC d'une pièce, TVA,
-- taux de marque visé sur le coût matière (0,7 = 70 %).
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null default '' check (char_length(name) <= 200),
  portions numeric(10,2) not null default 1 check (portions > 0),
  price numeric(12,2) not null default 0 check (price >= 0),
  vat numeric(4,2) not null default 5.5 check (vat in (0, 5.5, 10, 20)),
  target numeric(4,3) not null default 0.7 check (target >= 0 and target < 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists recipes_user_idx on public.recipes(user_id);
alter table public.recipes enable row level security;
drop policy if exists "chacun gère ses recettes" on public.recipes;
create policy "chacun gère ses recettes" on public.recipes
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop trigger if exists recipes_limit on public.recipes;
create trigger recipes_limit before insert on public.recipes
  for each row execute function public.limit_rows('300', 'user_id');
drop trigger if exists recipes_touch on public.recipes;
create trigger recipes_touch before update on public.recipes
  for each row execute function public.touch_updated_at();

-- Composition des recettes : quantité de chaque matière (dans son unité) pour une fournée.
-- La recette et la matière doivent appartenir à la personne connectée.
create table if not exists public.recipe_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  quantity numeric(12,4) not null default 0 check (quantity >= 0),
  created_at timestamptz not null default now()
);
create index if not exists recipe_items_recipe_idx on public.recipe_items(recipe_id);
create index if not exists recipe_items_ingredient_idx on public.recipe_items(ingredient_id);
create index if not exists recipe_items_user_idx on public.recipe_items(user_id);
alter table public.recipe_items enable row level security;
drop policy if exists "chacun compose ses recettes" on public.recipe_items;
create policy "chacun compose ses recettes" on public.recipe_items
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.recipes r where r.id = recipe_id and r.user_id = (select auth.uid()))
    and exists (select 1 from public.ingredients i where i.id = ingredient_id and i.user_id = (select auth.uid()))
  );
drop trigger if exists recipe_items_limit on public.recipe_items;
create trigger recipe_items_limit before insert on public.recipe_items
  for each row execute function public.limit_rows('3000', 'user_id');

-- Factures lues : fournisseur, date, total et nombre de lignes (le fichier lui-même n'est pas conservé).
-- Une ligne est créée par le site avant chaque lecture : elle sert de compteur anti-abus, car chaque lecture
-- est facturée par le service d'IA. Pas de suppression par le client, pour que le compteur reste juste.
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  supplier text not null default '' check (char_length(supplier) <= 200),
  invoice_date date,
  total_ht numeric(12,2) not null default 0 check (total_ht >= 0),
  line_count integer not null default 0 check (line_count between 0 and 200),
  status text not null default 'Lecture' check (status in ('Lecture', 'Lue', 'Échec', 'Appliquée')),
  created_at timestamptz not null default now()
);
create index if not exists invoices_user_idx on public.invoices(user_id, created_at desc);
alter table public.invoices enable row level security;
drop policy if exists "factures : lecture" on public.invoices;
create policy "factures : lecture" on public.invoices
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "factures : ajout" on public.invoices;
create policy "factures : ajout" on public.invoices
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "factures : modification" on public.invoices;
create policy "factures : modification" on public.invoices
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Anti-abus : 30 lectures par jour et 300 par 30 jours au plus par compte. La date est fixée par la base.
-- Une lecture en échec ne compte pas dans les lectures gratuites du mois (abonnement, section 13) : seul le site,
-- avec la clé service_role, peut donc marquer une lecture « Échec ».
create or replace function public.prepare_invoice()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.status := 'Lecture';
    if (select count(*) from public.invoices where user_id = new.user_id and created_at > now() - interval '1 day') >= 30
       or (select count(*) from public.invoices where user_id = new.user_id and created_at > now() - interval '30 days') >= 300 then
      raise exception 'limite_factures' using hint = '30 factures par jour et 300 par mois au maximum';
    end if;
  else
    new.created_at := old.created_at;
    new.user_id := old.user_id;
    if new.status = 'Échec' and old.status is distinct from 'Échec' and coalesce((select auth.role()), '') <> 'service_role' then
      new.status := old.status;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists invoices_prepare on public.invoices;
create trigger invoices_prepare before insert or update on public.invoices
  for each row execute function public.prepare_invoice();

revoke all on function public.touch_updated_at() from public, anon, authenticated;
revoke all on function public.record_ingredient_price() from public, anon, authenticated;
revoke all on function public.prepare_invoice() from public, anon, authenticated;

-- 13. Abonnement « Recettes Pro » (paiement par Stripe)
-- Une ligne par compte, écrite uniquement par le site à la réception des événements Stripe (/api/stripe/webhook,
-- clé service_role, fonction save_subscription). Le client lit la sienne ; personne ne peut l'écrire depuis le
-- navigateur. Les règles d'accès à l'abonnement sont dans lib/abonnement.mjs.
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text not null check (char_length(stripe_customer_id) <= 255),
  stripe_subscription_id text not null check (char_length(stripe_subscription_id) <= 255),
  status text not null check (char_length(status) <= 40),
  price_id text check (char_length(price_id) <= 255),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  event_at timestamptz not null,
  updated_at timestamptz not null default now()
);
create index if not exists subscriptions_customer_idx on public.subscriptions(stripe_customer_id);
alter table public.subscriptions enable row level security;
drop policy if exists "abonnement : lecture" on public.subscriptions;
create policy "abonnement : lecture" on public.subscriptions
  for select to authenticated using (user_id = (select auth.uid()));

-- Enregistre l'état d'un abonnement Stripe. Stripe peut envoyer ses événements dans le désordre : un événement
-- plus ancien que le dernier enregistré est ignoré, et la fin d'un ancien abonnement n'écrase pas un abonnement
-- plus récent du même compte. Un compte supprimé entre-temps est ignoré.
create or replace function public.save_subscription(
  p_user_id uuid, p_customer text, p_subscription text, p_status text, p_price text,
  p_period_end timestamptz, p_cancel boolean, p_event_at timestamptz
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.subscriptions as s
    (user_id, stripe_customer_id, stripe_subscription_id, status, price_id, current_period_end, cancel_at_period_end, event_at, updated_at)
  select p_user_id, p_customer, p_subscription, p_status, p_price, p_period_end, p_cancel, p_event_at, now()
  where exists (select 1 from auth.users u where u.id = p_user_id)
    -- Sécurité supplémentaire : la fonction n'agit que pour le site (clé service_role), même si un droit d'exécution
    -- était accordé par erreur à un autre rôle
    and coalesce((select auth.role()), '') = 'service_role'
  on conflict (user_id) do update set
    stripe_customer_id = excluded.stripe_customer_id,
    stripe_subscription_id = excluded.stripe_subscription_id,
    status = excluded.status,
    price_id = excluded.price_id,
    current_period_end = excluded.current_period_end,
    cancel_at_period_end = excluded.cancel_at_period_end,
    event_at = excluded.event_at,
    updated_at = now()
  where s.event_at <= excluded.event_at
    and (s.stripe_subscription_id = excluded.stripe_subscription_id
         or excluded.status not in ('canceled', 'incomplete_expired'));
$$;
revoke all on function public.save_subscription(uuid, text, text, text, text, timestamptz, boolean, timestamptz) from public, anon, authenticated;
grant execute on function public.save_subscription(uuid, text, text, text, text, timestamptz, boolean, timestamptz) to service_role;

-- Droits d'exécution des fonctions.
-- Les fonctions de déclencheur s'exécutent toutes seules à chaque ajout ou modification : personne n'a besoin
-- de les appeler directement. Les fonctions de contrôle d'accès servent aux règles des comptes connectés :
-- un visiteur sans compte ne peut plus les appeler.
revoke all on function public.limit_products() from public, anon, authenticated;
revoke all on function public.limit_rows() from public, anon, authenticated;
revoke all on function public.check_request_rate() from public, anon, authenticated;
revoke all on function public.touch_last_contact() from public, anon, authenticated;
revoke all on function public.touch_dossier() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.can_access_dossier(uuid) from public, anon;
revoke all on function public.can_access_dossier_path(text) from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;
grant execute on function public.can_access_dossier(uuid) to authenticated, service_role;
grant execute on function public.can_access_dossier_path(text) to authenticated, service_role;
revoke all on function public.prepare_message() from public, anon, authenticated;
revoke all on function public.notifier_dossier() from public, anon, authenticated;
revoke all on function public.client_can_write(uuid) from public, anon;
revoke all on function public.can_upload_dossier_file(text) from public, anon;
revoke all on function public.mark_messages_read(uuid) from public, anon;
revoke all on function public.register_device(text, text) from public, anon;
grant execute on function public.client_can_write(uuid) to authenticated, service_role;
grant execute on function public.can_upload_dossier_file(text) to authenticated, service_role;
grant execute on function public.mark_messages_read(uuid) to authenticated, service_role;
grant execute on function public.register_device(text, text) to authenticated, service_role;

-- 10. Vous déclarer administrateur (à faire APRÈS avoir créé votre compte sur le site)
-- Remplacez l'e-mail puis exécutez cette ligne seule :
-- insert into public.admins (user_id) select id from auth.users where email = 'votre.adresse@exemple.fr';
