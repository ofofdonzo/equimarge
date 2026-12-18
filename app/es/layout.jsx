import SiteLayout, { siteMetadata, siteViewport } from '@/components/SiteLayout';

export const generateMetadata = () => siteMetadata('es');
export const viewport = siteViewport;

export default function Layout({ children }) {
  return <SiteLayout lang="es">{children}</SiteLayout>;
}
