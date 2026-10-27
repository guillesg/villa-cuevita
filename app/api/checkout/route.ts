import Stripe from 'stripe';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { db, rateLimit } from '@/lib/db';
import { addDays, canBook } from '@/lib/dates';
import { bookingEnabled, priceCents, siteUrl } from '@/lib/site';
import { sameOrigin } from '@/lib/auth';
export const runtime = 'nodejs';
const schema = z.object({ start: z.string().refine(d => canBook(d, [])), name: z.string().trim().min(3).max(120), email: z.string().email().max(254), phone: z.string().trim().min(6).max(30), guests: z.coerce.number().int().min(1).max(4), consent: z.literal(true), lang: z.enum(['es', 'en']).default('es') });
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: 'Origen no válido.' }, { status: 403 });
  if (!bookingEnabled) return Response.json({ error: 'Las reservas reales todavía no están activadas.' }, { status: 503 });
  const data = schema.safeParse(await request.json().catch(() => null));
  if (!data.success) return Response.json({ error: 'Revisa las fechas, los datos y las condiciones.' }, { status: 400 });
  const values = data.data; const id = randomUUID();
  try {
    if (!await rateLimit('checkout-global', 40, 3600) || !await rateLimit(`checkout:${values.email.toLowerCase()}`, 3, 3600)) return Response.json({ error: 'Demasiados intentos. Inténtalo más tarde.' }, { status: 429 });
    const sql = db();
    const held = await sql.begin(async tx => {
      await tx`SELECT pg_advisory_xact_lock(72631001)`;
      const overlaps = await tx`SELECT id FROM stays WHERE status IN ('confirmed', 'pending', 'blocked') AND start_date < ${addDays(values.start, 3)}::date AND end_date > ${values.start}::date LIMIT 1`;
      if (overlaps.length) return false;
      await tx`INSERT INTO stays (id, start_date, end_date, kind, status, guest_name, email, phone, guests, amount_cents, consent_at) VALUES (${id}, ${values.start}, ${addDays(values.start, 3)}, 'booking', 'pending', ${values.name}, ${values.email}, ${values.phone}, ${values.guests}, ${priceCents}, NOW())`;
      return true;
    });
    if (!held) return Response.json({ error: values.lang === 'en' ? 'These dates are no longer available. Please choose another stay.' : 'Estas fechas ya no están disponibles. Elige otra estancia.' }, { status: 409 });
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { maxNetworkRetries: 2 });
    const session = await stripe.checkout.sessions.create({
      mode: 'payment', payment_method_types: ['card'], customer_email: values.email, locale: values.lang,
      line_items: [{ quantity: 1, price_data: { currency: 'eur', unit_amount: priceCents, product_data: { name: 'Villa Cuevita · 3 noches', description: `${values.start} → ${addDays(values.start, 3)} · ${values.guests} huéspedes` } } }],
      metadata: { booking_id: id }, client_reference_id: id,
      expires_at: Math.floor(Date.now() / 1000) + 1800,
      success_url: `${siteUrl}/reserva/resultado?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/${values.lang === 'en' ? 'en' : ''}?reserva=cancelada`,
    }, { idempotencyKey: `booking-${id}` });
    await sql`UPDATE stays SET stripe_session = ${session.id} WHERE id = ${id}`;
    return Response.json({ url: session.url });
  } catch (error) {
    // Un fallo de red puede ocultar una sesión creada en Stripe. Conservar el bloqueo
    // hasta recibir su webhook, en lugar de permitir un segundo cobro por esas fechas.
    if (error instanceof Stripe.errors.StripeInvalidRequestError) await db()`UPDATE stays SET status = 'expired' WHERE id = ${id} AND status = 'pending'`.catch(() => {});
    console.error('Checkout failed', { bookingId: id, type: error instanceof Error ? error.name : 'unknown' });
    return Response.json({ error: 'No se ha podido iniciar el pago. Inténtalo más tarde. Si ya pagaste, no repitas el pago y contacta con la propietaria.' }, { status: 503 });
  }
}
