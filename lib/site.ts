export const siteUrl = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const priceCents = Number(process.env.STAY_PRICE_CENTS || 45000);
export const bookingEnabled = process.env.BOOKING_ENABLED === 'true' && !!process.env.DATABASE_URL && !!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_WEBHOOK_SECRET && Number.isSafeInteger(priceCents) && priceCents > 0;
