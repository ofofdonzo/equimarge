import SiteLayout, { siteMetadata, siteViewport } from '@/components/SiteLayout';

export const generateMetadata = () => siteMetadata('en');
export const viewport = siteViewport;

export default function Layout({ children }) {
  return <SiteLayout lang="en">{children}</SiteLayout>;
}
