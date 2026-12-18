import LoginPage from '@/components/pages/LoginPage';
import { metadataFor } from '@/lib/texts/index.mjs';

export const metadata = metadataFor('login', 'en');

export default function Page() {
  return <LoginPage lang="en" />;
}
