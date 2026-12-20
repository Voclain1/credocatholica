import type { Metadata } from 'next';
import { EB_Garamond, Inter } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';

const serifFont = EB_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-eb-garamond',
  display: 'swap',
});

const sansFont = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const siteUrlStr = process.env.SITE_URL || 'https://credocatholica.com';
const isStagingOrPreview =
  process.env.SITE_ENV === 'staging' ||
  process.env.SITE_ENV === 'preview' ||
  process.env.VERCEL_ENV === 'preview';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrlStr),
  title: {
    default: 'CredoCatholica — Daily Liturgical Companion & Reference Library',
    template: '%s | CredoCatholica',
  },
  description:
    'CredoCatholica is a global Catholic digital platform providing daily liturgical companionship, a permanent Catholic reference library, and structured formation pathways.',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    title: 'CredoCatholica — Daily Liturgical Companion & Reference Library',
    description:
      'A structured Catholic digital platform providing daily liturgical companionship, a permanent Catholic reference library, and structured formation pathways.',
    url: siteUrlStr,
    siteName: 'CredoCatholica',
    images: [
      {
        url: '/og/og-default.png',
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'CredoCatholica — Faith Received. Truth Preserved. Life Formed.',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CredoCatholica',
    description:
      'Daily liturgical companion, permanent Catholic reference library, and structured formation pathways.',
    images: ['/og/og-default.png'],
  },
  verification: {
    google: 'ZedExayfaho_2AHf9WfHVzcxo26065Su8O7esDdqxPQ',
  },
  robots: isStagingOrPreview
    ? { index: false, follow: false }
    : { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLdOrg = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'CredoCatholica',
    url: siteUrlStr,
    logo: `${siteUrlStr}/brand-mark.svg`,
    slogan: 'Faith Received. Truth Preserved. Life Formed.',
    description:
      'A global Catholic digital platform providing daily liturgical companionship, a permanent Catholic reference library, and structured formation pathways.',
  };

  const jsonLdWebSite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'CredoCatholica',
    url: siteUrlStr,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrlStr}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="en" className={`${serifFont.variable} ${sansFont.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" style={{ minHeight: 'calc(100vh - 12rem)', paddingBottom: '3.5rem' }}>
          {children}
        </main>
        <SiteFooter />
        <MobileBottomNav />
      </body>
    </html>
  );
}
