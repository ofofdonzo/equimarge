import LoginPage from '@/components/pages/LoginPage';
import { metadataFor } from '@/lib/texts/index.mjs';

export const metadata = metadataFor('login', 'es');

export default function Page() {
  return <LoginPage lang="es" />;
}
