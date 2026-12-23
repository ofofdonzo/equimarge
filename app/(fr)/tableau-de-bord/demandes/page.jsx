import SpaceRequestsPage from '@/components/pages/SpaceRequestsPage';
import { spaceMetadata } from '@/lib/texts/index.mjs';

export const metadata = spaceMetadata('requests', 'fr');
export const dynamic = 'force-dynamic';

export default function Page() {
  return <SpaceRequestsPage lang="fr" />;
}
