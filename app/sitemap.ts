import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';
export default function sitemap(): MetadataRoute.Sitemap { return process.env.SITE_INDEXABLE === 'true' ? ['', '/en'].map(path => ({ url: `${siteUrl}${path}`, changeFrequency: 'weekly' as const, priority: path ? 0.8 : 1, alternates: { languages: { es: siteUrl, en: `${siteUrl}/en` } } })) : []; }
