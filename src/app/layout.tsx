import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

/**
 * Roboto — project typeface.
 * Loaded via next/font/google (self-hosted, no external requests).
 *
 * Roboto is not a variable font, so weights must be declared
 * explicitly. We load 400 (regular), 500 (medium), 700 (bold).
 * The CSS variable `--font-roboto` is consumed by the `--font-sans`
 * token in globals.css.
 */
const roboto = Roboto({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-roboto',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Chat App',
  description: 'Real-time chat application',
  icons: {
    icon: '/logo.png',
  },
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${roboto.variable} h-full`}>
      <body className="min-h-full flex flex-col font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
