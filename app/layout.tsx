import type { Metadata } from 'next';
import './globals.css';
import './house.css';
import { siteUrl } from '@/lib/site';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Villa Cuevita · Casa cueva con piscina en Gáldar', template: '%s | Villa Cuevita' },
  description: 'Tres noches para desconectar en una casa cueva con piscina en Gáldar, Gran Canaria. Descubre el norte de la isla y el Camino de Santiago.',
  robots: { index: process.env.SITE_INDEXABLE === 'true', follow: process.env.SITE_INDEXABLE === 'true' },
  openGraph: { type: 'website', siteName: 'Villa Cuevita', locale: 'es_ES', title: 'Villa Cuevita · Tu pausa en Gran Canaria', description: 'Casa cueva con piscina en Gáldar. Tres noches a otro ritmo.' },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
