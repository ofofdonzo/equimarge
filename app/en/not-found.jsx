import NotFoundPage from '@/components/pages/NotFoundPage';
import { textsFor } from '@/lib/texts/index.mjs';

export const metadata = { title: textsFor('en').notFound.title, robots: { index: false } };

export default function NotFound() {
  return <NotFoundPage lang="en" />;
}
