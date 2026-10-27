import postgres from 'postgres';
import { createHash } from 'node:crypto';
let connection: ReturnType<typeof postgres> | undefined;
export function db() {
  if (!process.env.DATABASE_URL) throw new Error('Base de datos no configurada');
  connection ||= postgres(process.env.DATABASE_URL, { max: 5, idle_timeout: 20, connect_timeout: 10, prepare: false, types: { date: { to: 1082, from: [1082], serialize: (value: string) => value, parse: (value: string) => value } } });
  return connection;
}
export async function rateLimit(identity: string, max: number, seconds = 900): Promise<boolean> {
  const key = createHash('sha256').update(identity).digest('hex');
  const rows = await db()`INSERT INTO request_limits (key, attempts, reset_at) VALUES (${key}, 1, NOW() + ${seconds} * interval '1 second') ON CONFLICT (key) DO UPDATE SET attempts = CASE WHEN request_limits.reset_at < NOW() THEN 1 ELSE request_limits.attempts + 1 END, reset_at = CASE WHEN request_limits.reset_at < NOW() THEN NOW() + ${seconds} * interval '1 second' ELSE request_limits.reset_at END RETURNING attempts`;
  return rows[0].attempts <= max;
}
