import type { APIRoute } from 'astro';
import { locales } from '@/lib/i18n';

export const GET: APIRoute = ({ site }) => {
  const urls = locales.map((locale) => `<url><loc>${new URL(locale, site)}</loc></url>`).join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { 'content-type': 'application/xml' } },
  );
};
