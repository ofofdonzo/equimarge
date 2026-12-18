import HomePage from '@/components/pages/HomePage';
import { alternatesFor } from '@/lib/i18n.mjs';

export const metadata = { alternates: alternatesFor('home', 'fr') };

export default function Page() {
  return <HomePage lang="fr" />;
}
