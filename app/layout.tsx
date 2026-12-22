import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { CURRENT_YEAR } from '@/lib/tools';
export const metadata: Metadata = {
  metadataBase: new URL('https://bussigo.com'),
  title: { default: `Bussigo Online Tools (${CURRENT_YEAR})`, template: '%s | Bussigo' },
  description: 'Free online calculators and file converters for finance, business, spreadsheets and construction.',
  applicationName: 'Bussigo', manifest: '/manifest.webmanifest', icons: { icon: '/favicon.svg' },
  alternates: { canonical: '/', languages: { 'en-US': '/', 'en-GB': '/', 'x-default': '/' } },
  openGraph: { type: 'website', siteName: 'Bussigo', title: 'Bussigo | Free Online Business Tools', description: 'Practical online calculators and file converters.' },
  robots: { index: true, follow: true }
};
const organization = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Bussigo', url: 'https://bussigo.com' };
const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Bussigo', url: 'https://bussigo.com', description: 'Free online calculators and file converters.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([organization, website]) }} /><Header/><main>{children}</main><Footer/></body></html>;
}
