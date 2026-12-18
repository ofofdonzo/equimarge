import ContactPage from '@/components/pages/ContactPage';
import { metadataFor } from '@/lib/texts/index.mjs';

export const metadata = metadataFor('contact', 'fr');
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }) {
  return <ContactPage lang="fr" offer={(await searchParams).offre} />;
}
