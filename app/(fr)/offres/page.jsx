import OffersPage from '@/components/pages/OffersPage';
import { metadataFor } from '@/lib/texts/index.mjs';

export const metadata = metadataFor('offers', 'fr');

export default function Page() {
  return <OffersPage lang="fr" />;
}
