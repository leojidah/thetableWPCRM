import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'TheTable CRM',
  description: 'Multi-projekt CRM system',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sv" data-theme="dark">
      <body>{children}</body>
    </html>
  );
}
