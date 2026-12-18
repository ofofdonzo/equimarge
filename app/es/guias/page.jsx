import GuidesPage from '@/components/pages/GuidesPage';
import { metadataFor } from '@/lib/texts/index.mjs';

export const metadata = metadataFor('guides', 'es');

export default function Page() {
  return <GuidesPage lang="es" />;
}
