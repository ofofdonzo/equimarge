import Link from 'next/link';

// Navigation du poste de travail : les demandes reçues, les dossiers clients, l'agenda.
const TABS = [
  { key: 'demandes', href: '/admin', label: 'Demandes' },
  { key: 'clients', href: '/admin/clients', label: 'Dossiers clients' },
  { key: 'agenda', href: '/admin/agenda', label: 'Agenda' },
];

export default function AdminNav({ current }) {
  return (
    <nav className="space-nav" aria-label="Poste de travail">
      {TABS.map((t) => (
        <Link key={t.key} href={t.href} aria-current={t.key === current ? 'page' : undefined}>
          {t.label}
        </Link>
      ))}
      {/* L'espace tel que les clients le voient */}
      <Link href="/tableau-de-bord/demandes" className="switch">Voir l’espace client</Link>
    </nav>
  );
}
