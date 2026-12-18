import NewPasswordPage from '@/components/pages/NewPasswordPage';
import { metadataFor } from '@/lib/texts/index.mjs';

export const metadata = metadataFor('newPassword', 'es');

export default function Page() {
  return <NewPasswordPage lang="es" />;
}
