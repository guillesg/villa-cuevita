import Admin from '@/components/admin';
import { authConfigured, isAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Administración', robots: { index: false, follow: false } };
export default async function Page() { return <Admin demo={!process.env.DATABASE_URL} authenticated={await isAdmin()} configured={authConfigured()} />; }
