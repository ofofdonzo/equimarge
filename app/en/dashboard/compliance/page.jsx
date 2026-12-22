import SpaceDossierPage from '@/components/pages/SpaceDossierPage';
import { spaceMetadata } from '@/lib/texts/index.mjs';

export const metadata = spaceMetadata('dossierPage', 'en');
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }) {
  const { onglet } = await searchParams;
  return <SpaceDossierPage lang="en" tab={onglet} />;
}
