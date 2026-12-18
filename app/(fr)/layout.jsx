import SiteLayout, { siteMetadata, siteViewport } from '@/components/SiteLayout';

export const generateMetadata = () => siteMetadata('fr');
export const viewport = siteViewport;

export default function Layout({ children }) {
  return <SiteLayout lang="fr">{children}</SiteLayout>;
}
