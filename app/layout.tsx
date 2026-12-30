import type { Metadata } from 'next';
import { Fraunces, Instrument_Sans } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', axes: ['opsz'] });
const instrument = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument' });

const title = 'Tirage: your room, printed true';
const description = 'See a room restyled in a style you can name. Try a sample room, no signup.';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title, description,
  openGraph: { title, description, images: [{ url: '/tirage/cards/og-card.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/tirage/cards/og-card.jpg'] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${instrument.variable}`}>{children}</body>
    </html>
  );
}
