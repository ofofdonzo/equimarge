import NewPasswordPage from '@/components/pages/NewPasswordPage';
import { metadataFor } from '@/lib/texts/index.mjs';

export const metadata = metadataFor('newPassword', 'fr');

export default function Page() {
  return <NewPasswordPage lang="fr" />;
}
