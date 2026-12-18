import { authConfigured, login, logout, safeEqual, sameOrigin } from '@/lib/auth';
import { rateLimit } from '@/lib/db';

// En la demo sin PostgreSQL el límite se aplica por instancia.
let localAttempts = { count: 0, resetAt: 0 };
async function allowAttempt() {
  if (process.env.DATABASE_URL) return rateLimit('admin-login', 10, 900);
  if (Date.now() >= localAttempts.resetAt) localAttempts = { count: 0, resetAt: Date.now() + 900_000 };
  return ++localAttempts.count <= 10;
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: 'Origen no válido.' }, { status: 403 });
  if (!authConfigured()) return Response.json({ error: 'El acceso de administración todavía no está configurado.' }, { status: 503 });
  try {
    if (!await allowAttempt()) return Response.json({ error: 'Demasiados intentos. Espera 15 minutos.' }, { status: 429 });
    const { password } = await request.json();
    if (typeof password !== 'string' || !safeEqual(password, process.env.ADMIN_PASSWORD!)) return Response.json({ error: 'Contraseña incorrecta.' }, { status: 401 });
    await login(); return Response.json({ ok: true });
  } catch { return Response.json({ error: 'No se ha podido iniciar sesión.' }, { status: 503 }); }
}
export async function DELETE(request: Request) { if (!sameOrigin(request)) return new Response(null, { status: 403 }); await logout(); return Response.json({ ok: true }); }
