import { db } from '@/lib/db';
import { nightsBetween } from '@/lib/dates';
export const dynamic = 'force-dynamic';
export async function GET() {
  if (!process.env.DATABASE_URL) return Response.json({ dates: [], demo: true }, { headers: { 'Cache-Control': 'no-store' } });
  try { const rows = await db()`SELECT start_date, end_date FROM stays WHERE status IN ('confirmed', 'pending', 'blocked') AND end_date >= CURRENT_DATE AND start_date <= CURRENT_DATE + 368`;
    return Response.json({ dates: Array.from(new Set(rows.flatMap(row => nightsBetween(row.start_date, row.end_date)))), demo: false }, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return Response.json({ error: 'No se puede consultar la disponibilidad.' }, { status: 503 }); }
}
