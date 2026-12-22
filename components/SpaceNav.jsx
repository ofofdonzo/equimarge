import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { pathFor } from '@/lib/i18n.mjs';
import { spaceTextsFor } from '@/lib/texts/index.mjs';

// Onglets de l'espace client : accueil, demandes de devis, dossier, compte (adresses : lib/i18n.mjs).
const TABS = [
  { page: 'space', label: 'home' },
  { page: 'spaceRequests', label: 'requests' },
  { page: 'spaceDossier', label: 'dossier' },
  { page: 'spaceAccount', label: 'account' },
];

// `current` : page affichée. L'administrateur qui consulte l'espace client garde un lien de retour vers son poste de travail.
export default async function SpaceNav({ lang, current }) {
  const t = spaceTextsFor(lang).nav;
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc('is_admin');
  return (
    <nav className="space-nav" aria-label={t.label}>
      {TABS.map(({ page, label }) => (
        <Link key={page} href={pathFor(page, lang)} aria-current={page === current ? 'page' : undefined}>
          {t[label]}
        </Link>
      ))}
      {isAdmin && <Link href="/admin" className="switch">{t.workspace}</Link>}
    </nav>
  );
}
