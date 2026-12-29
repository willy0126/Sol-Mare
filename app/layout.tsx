import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Noto_Serif_KR } from 'next/font/google';

import './globals.scss';

const notoSerif = Noto_Serif_KR({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-noto-serif',
});

export const metadata: Metadata = {
  title: 'SOL MARE',
  description: 'A private coastal retreat between the sun and the sea.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" data-scroll-behavior="smooth" className={notoSerif.variable}>
      <body>{children}</body>
    </html>
  );
}
