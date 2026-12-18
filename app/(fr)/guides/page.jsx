import GuidesPage from '@/components/pages/GuidesPage';
import { metadataFor } from '@/lib/texts/index.mjs';

export const metadata = metadataFor('guides', 'fr');

export default function Page() {
  return <GuidesPage lang="fr" />;
}
