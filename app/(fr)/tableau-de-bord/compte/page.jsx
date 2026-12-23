import SpaceAccountPage from '@/components/pages/SpaceAccountPage';
import { spaceMetadata } from '@/lib/texts/index.mjs';

export const metadata = spaceMetadata('account', 'fr');
export const dynamic = 'force-dynamic';

export default function Page() {
  return <SpaceAccountPage lang="fr" />;
}
