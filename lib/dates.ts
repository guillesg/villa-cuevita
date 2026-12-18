export const NIGHTS = 3;
export function dateKey(date: Date): string { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
export function parseDate(value: string): Date { return new Date(`${value}T12:00:00`); }
export function addDays(value: string, days: number): string { const date = parseDate(value); date.setDate(date.getDate() + days); return dateKey(date); }
export function today(): string { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Atlantic/Canary', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
export function isDate(value: string): boolean { return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseDate(value).getTime()) && dateKey(parseDate(value)) === value; }
export function nightsBetween(start: string, end: string): string[] { const result: string[] = []; for (let d = start; d < end && result.length < 730; d = addDays(d, 1)) result.push(d); return result; }
export function canBook(start: string, unavailable: string[], current = today()): boolean { return isDate(start) && start >= current && start <= addDays(current, 365) && nightsBetween(start, addDays(start, NIGHTS)).every(day => !unavailable.includes(day)); }
export function formatDate(value: string, locale = 'es'): string { return parseDate(value).toLocaleDateString(locale, { day: 'numeric', month: 'short' }); }

// El calendario público solo permite llegadas durante el próximo año.
export function publicNights(start: string, end: string, current = today()) {
  const limit = addDays(current, 365 + NIGHTS);
  return nightsBetween(start < current ? current : start, end > limit ? limit : end);
}
