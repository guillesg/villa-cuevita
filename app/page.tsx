import Landing from '@/components/landing';
import { bookingEnabled, priceCents } from '@/lib/site';
export const metadata = { alternates: { canonical: '/', languages: { es: '/', en: '/en' } } };
export default function Page() { return <Landing lang="es" live={bookingEnabled} price={priceCents / 100} />; }
