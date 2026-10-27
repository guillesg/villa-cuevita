import Stripe from 'stripe';
import { db } from '@/lib/db';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET || !process.env.DATABASE_URL) return Response.json({ error: 'Not configured' }, { status: 503 });
  const signature = request.headers.get('stripe-signature');
  if (!signature) return Response.json({ error: 'Missing signature' }, { status: 400 });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  let event: Stripe.Event;
  try { event = stripe.webhooks.constructEvent(await request.text(), signature, process.env.STRIPE_WEBHOOK_SECRET); } catch { return Response.json({ error: 'Invalid signature' }, { status: 400 }); }
  if (!['checkout.session.completed', 'checkout.session.expired'].includes(event.type)) return Response.json({ received: true });
  const session = event.data.object as Stripe.Checkout.Session;
  const id = session.metadata?.booking_id;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: 'Invalid booking' }, { status: 400 });
  try {
    await db().begin(async tx => {
      await tx`SELECT pg_advisory_xact_lock(72631001)`;
      const rows = await tx`SELECT * FROM stays WHERE id = ${id} FOR UPDATE`;
      const booking = rows[0];
      if (!booking || booking.kind !== 'booking') throw new Error('Unknown booking');
      if (booking.stripe_session && booking.stripe_session !== session.id) throw new Error('Session mismatch');
      if (event.type === 'checkout.session.completed' && session.payment_status === 'paid') {
        if (session.amount_total !== booking.amount_cents || session.currency !== 'eur') throw new Error('Amount mismatch');
        if (booking.status === 'expired') throw new Error('Unexpected paid expired booking');
        await tx`UPDATE stays SET status = 'confirmed', stripe_session = ${session.id} WHERE id = ${id} AND status = 'pending'`;
      } else if (event.type === 'checkout.session.expired') { await tx`UPDATE stays SET status = 'expired', stripe_session = ${session.id} WHERE id = ${id} AND status = 'pending'`; }
    });
    return Response.json({ received: true });
  } catch { return Response.json({ error: 'Could not process event; retry required' }, { status: 500 }); }
}
