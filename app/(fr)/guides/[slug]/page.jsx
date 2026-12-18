import GuidePage, { guideMetadata } from '@/components/pages/GuidePage';
import { GUIDES, slugOf } from '@/lib/guides';

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: slugOf(g, 'fr') }));
export const generateMetadata = async ({ params }) => guideMetadata((await params).slug, 'fr');

export default async function Page({ params }) {
  return <GuidePage slug={(await params).slug} lang="fr" />;
}
