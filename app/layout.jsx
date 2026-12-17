import './globals.css';
import { getSiteUrl } from '@/lib/site';

const siteUrl = getSiteUrl();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Muchineko — Bauhaus Rooftop Cat Runner',
    template: '%s | Muchineko',
  },
  description:
    'Dash across 10 Bauhaus Tokyo rooftops, leap over skybridges, scoop up floating kibble and cat cans, and climb the Endless leaderboard in Muchineko.',
  applicationName: 'Muchineko',
  keywords: [
    'Muchineko',
    'むちねこ',
    'cat runner game',
    'browser platformer',
    'Bauhaus web game',
    'endless rooftop runner',
    'HTML5 canvas game',
  ],
  authors: [{ name: 'Muchineko Studio' }],
  creator: 'Muchineko Studio',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Muchineko',
    locale: 'en_US',
    alternateLocale: ['ja_JP'],
    title: 'Muchineko — Bauhaus Rooftop Cat Runner',
    description:
      'Run across 10 Bauhaus rooftops, collect floating kibble and cat food cans, and compete on the Endless skyline leaderboard.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Muchineko — Bauhaus Rooftop Cat Runner',
    description:
      'Run across 10 Bauhaus rooftops, collect floating kibble and cat food cans, and compete on the Endless skyline leaderboard.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#F6F4EE',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'VideoGame',
  name: 'Muchineko',
  alternateName: 'むちねこ',
  description:
    'A Bauhaus-inspired 2D rooftop cat runner featuring 10 curated stages, a dynamic Endless mode, and a global leaderboard.',
  genre: ['Platformer', 'Endless Runner', 'Arcade'],
  gamePlatform: 'Web Browser',
  applicationCategory: 'Game',
  operatingSystem: 'Any',
  inLanguage: ['en', 'ja'],
  url: siteUrl,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
