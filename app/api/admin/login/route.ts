import { authConfigured, login, logout, safeEqual, sameOrigin } from '@/lib/auth';
import { rateLimit } from '@/lib/db';
import { siteUrl } from '@/lib/site';

// Solo para probar el login en el equipo sin una base de datos conectada.
// En un despliegue público el límite de intentos siempre se guarda en PostgreSQL.
let localAttempts = { count: 0, resetAt: 0 };
async function allowAttempt() {
  if (process.env.DATABASE_URL) return rateLimit('admin-login', 10, 900);
  if (Date.now() >= localAttempts.resetAt) localAttempts = { count: 0, resetAt: Date.now() + 900_000 };
  return ++localAttempts.count <= 10;
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: 'Origen no válido.' }, { status: 403 });
  const localDemo = ['localhost', '127.0.0.1'].includes(new URL(siteUrl).hostname);
  if (!authConfigured() || (!process.env.DATABASE_URL && !localDemo)) return Response.json({ error: 'El acceso de administración todavía no está configurado.' }, { status: 503 });
  try {
    if (!await allowAttempt()) return Response.json({ error: 'Demasiados intentos. Espera 15 minutos.' }, { status: 429 });
    const { password } = await request.json();
    if (typeof password !== 'string' || !safeEqual(password, process.env.ADMIN_PASSWORD!)) return Response.json({ error: 'Contraseña incorrecta.' }, { status: 401 });
    await login(); return Response.json({ ok: true });
  } catch { return Response.json({ error: 'No se ha podido iniciar sesión.' }, { status: 503 }); }
}
export async function DELETE(request: Request) { if (!sameOrigin(request)) return new Response(null, { status: 403 }); await logout(); return Response.json({ ok: true }); }
