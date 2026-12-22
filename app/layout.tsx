import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import '../src/site-layout.css';
import { BUSINESS_INFO, buildHairSalonSchemaJsonLd } from '../src/data/barbershopData';
import { SEO_TITLE, SEO_DESCRIPTION, SITE_URL } from '../src/lib/seo';

export const metadata: Metadata = {
  title: SEO_TITLE,
  description: SEO_DESCRIPTION,
  keywords: [
    'best ladies salon in rajkot',
    'women hair salon rajkot',
    'bridal makeup artist rajkot',
    'indira circle salon rajkot',
    'university road rajkot salon',
    'balayage and keratin rajkot',
    'hydra glow facial rajkot',
    'gel nail art rajkot',
    'layer haircut ladies rajkot',
    'akruti salon rajkot',
  ],
  ...(SITE_URL ? {
    metadataBase: new URL(SITE_URL),
    alternates: { canonical: `${SITE_URL}/` },
  } : {}),
  ...(process.env.GOOGLE_SITE_VERIFICATION ? {
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  } : {}),
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: SEO_TITLE,
    ...(SITE_URL ? { url: `${SITE_URL}/` } : {}),
    description: SEO_DESCRIPTION,
    siteName: BUSINESS_INFO.name,
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: '/assets/brand/akruti-card.jpg',
        width: 1200,
        height: 630,
        alt: 'Akruti Salon & Academy Rajkot - Ladies Hair, Skin and Bridal Studio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: ['/assets/brand/akruti-card.jpg'],
  },
  icons: {
    icon: [
      { url: '/assets/brand/akruti-icon.png', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

const salonSchema = {
  ...buildHairSalonSchemaJsonLd(BUSINESS_INFO),
  description: SEO_DESCRIPTION,
  ...(SITE_URL ? {
    '@id': `${SITE_URL}/#salon`,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/akruti-logo.png`,
  } : {}),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="scroll-smooth" data-theme="light" suppressHydrationWarning>
      <head>
        {/* Runs before first paint, so a returning visitor never sees the intro flash. */}
        <script
          dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('akruti-intro-seen'))document.documentElement.dataset.introSeen='1'}catch(e){}" }}
        />
        <link rel="stylesheet" href="/fonts/fonts.css" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Lora:wght@400;500;600&display=swap"
        />
      </head>
      <body className="bg-[#FFF9F7] text-[#211B20] antialiased selection:bg-[#BA0057] selection:text-[#FFFFFF]">
        <Script id="theme-bootstrap" strategy="beforeInteractive">
          {`try { const theme = localStorage.getItem('akruti-salon-theme') || localStorage.getItem('relook-theme'); document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light'; } catch { document.documentElement.dataset.theme = 'light'; }`}
        </Script>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(salonSchema).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  );
}
