import AssessmentPage from '@/components/pages/AssessmentPage';
import { metadataFor } from '@/lib/texts/index.mjs';

export const metadata = metadataFor('assessment', 'fr');

export default function Page() {
  return <AssessmentPage lang="fr" />;
}
