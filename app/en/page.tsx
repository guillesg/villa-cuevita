import Landing from '@/components/landing';
import { bookingEnabled, priceCents } from '@/lib/site';
export const metadata = {
  title: 'Cave house with pool in Gáldar, Gran Canaria',
  description: 'Slow down for three nights at a cave house with a pool in Gáldar, Gran Canaria. Discover the north of the island and the Camino de Santiago.',
  alternates: { canonical: '/en', languages: { es: '/', en: '/en' } },
  openGraph: { locale: 'en_GB', title: 'Villa Cuevita · Your island escape', description: 'A cave house with a pool in Gáldar, Gran Canaria. Three nights at your own pace.' },
};
export default function Page() { return <Landing lang="en" live={bookingEnabled} price={priceCents / 100} />; }
