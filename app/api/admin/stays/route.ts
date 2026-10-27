import { isAdmin, sameOrigin } from '@/lib/auth';
import { db } from '@/lib/db';
import { addDays, isDate, today } from '@/lib/dates';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
export const dynamic = 'force-dynamic';
export async function GET() {
  if (!await isAdmin()) return Response.json({ error: 'Inicia sesión.' }, { status: 401 });
  try { const rows = await db()`SELECT id, start_date AS start, end_date AS end, kind, status, guest_name AS name, email, phone, guests, note FROM stays WHERE status IN ('confirmed', 'pending', 'blocked') ORDER BY start_date`;
    return Response.json({ stays: rows }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch { return Response.json({ error: 'No se han podido cargar las reservas.' }, { status: 503 }); }
}
const blockSchema = z.object({ start: z.string().refine(isDate), end: z.string().refine(isDate), note: z.string().trim().max(200).default('Uso personal') }).refine(v => v.start >= today() && v.end > v.start && v.end <= addDays(today(), 368));
export async function POST(request: Request) {
  if (!sameOrigin(request) || !await isAdmin()) return Response.json({ error: 'Acceso no autorizado.' }, { status: 403 });
  const data = blockSchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return Response.json({ error: 'Revisa el intervalo de fechas.' }, { status: 400 });
  try {
    const created = await db().begin(async tx => {
      await tx`SELECT pg_advisory_xact_lock(72631001)`;
      const existing = await tx`SELECT id FROM stays WHERE status IN ('confirmed', 'pending', 'blocked') AND start_date < ${data.data.end}::date AND end_date > ${data.data.start}::date`;
      if (existing.length) return false;
      await tx`INSERT INTO stays (id, start_date, end_date, kind, status, note) VALUES (${randomUUID()}, ${data.data.start}, ${data.data.end}, 'block', 'blocked', ${data.data.note})`;
      return true;
    });
    return created ? Response.json({ ok: true }) : Response.json({ error: 'El intervalo coincide con una reserva o un bloqueo existente.' }, { status: 409 });
  } catch { return Response.json({ error: 'No se han podido bloquear las fechas.' }, { status: 503 }); }
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request) || !await isAdmin()) return Response.json({ error: 'Acceso no autorizado.' }, { status: 403 });
  const input = z.object({ id: z.string().uuid() }).safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: 'Identificador no válido.' }, { status: 400 });
  try { await db()`DELETE FROM stays WHERE id = ${input.data.id} AND kind = 'block'`; return Response.json({ ok: true }); } catch { return Response.json({ error: 'No se ha podido liberar el bloqueo.' }, { status: 503 }); }
}
