import SpaceHomePage from '@/components/pages/SpaceHomePage';
import { spaceMetadata } from '@/lib/texts/index.mjs';

export const metadata = spaceMetadata('home', 'en');
export const dynamic = 'force-dynamic';

export default function Page() {
  return <SpaceHomePage lang="en" />;
}
