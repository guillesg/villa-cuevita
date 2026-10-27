import Stripe from 'stripe';
import Link from 'next/link';
import { Check, Clock3 } from 'lucide-react';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Estado de tu reserva', robots: { index: false, follow: false } };
export default async function Result({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams; let paid = false; let confirmed = false;
  if (session_id?.startsWith('cs_') && process.env.STRIPE_SECRET_KEY && process.env.DATABASE_URL) {
    try { const stripe = new Stripe(process.env.STRIPE_SECRET_KEY); const session = await stripe.checkout.sessions.retrieve(session_id); paid = session.payment_status === 'paid'; if (paid && session.metadata?.booking_id) { const rows = await db()`SELECT status FROM stays WHERE id = ${session.metadata.booking_id}`; confirmed = rows[0]?.status === 'confirmed'; } } catch { /* No confirmar por un parámetro de URL. */ }
  }
  return <main className="success-page"><div className="success-icon">{confirmed ? <Check /> : <Clock3 />}</div><h1>{confirmed ? 'Tu pausa ya tiene fecha.' : paid ? 'Pago recibido.' : 'Consulta de reserva.'}</h1><p>{confirmed ? 'La reserva de tus tres noches está confirmada. Guarda el justificante de tu pago.' : paid ? 'Estamos esperando la confirmación definitiva de la reserva. Puedes actualizar esta página en unos segundos. No vuelvas a pagar.' : 'No hemos podido verificar una reserva confirmada. Si acabas de pagar, espera unos segundos y actualiza esta página antes de intentar otro pago.'}</p>{!confirmed && <a className="button primary" href={session_id ? `/reserva/resultado?session_id=${encodeURIComponent(session_id)}` : '/'}>Actualizar estado</a>}<p><Link href="/" className="text-link">Volver a la casa</Link></p></main>;
}
