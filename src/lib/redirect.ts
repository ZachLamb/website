import { defaultLocale, getLocaleFromAcceptLanguage, isValidLocale } from './i18n';

/**
 * Where to send an address that no page answers, or null for a 404.
 * The result always starts with "/" and a locale, so it can never leave this site.
 */
export function redirectFor(
  path: string,
  cookie: string | undefined,
  acceptLanguage: string | null,
): string | null {
  if (path === '/') {
    return `/${cookie && isValidLocale(cookie) ? cookie : getLocaleFromAcceptLanguage(acceptLanguage)}`;
  }
  // Missing files and API routes are not mistyped pages.
  if (path.includes('.') || path.startsWith('/api/')) return null;

  const segment = path.split('/')[1] ?? '';
  if (isValidLocale(segment)) {
    const bare = path.replace(/\/+$/, '');
    return bare === path ? null : bare;
  }
  // "/fr/privacy" asks for a language there is none of; "/privacy" just leaves it out.
  const looksLikeLocale = /^[a-z]{2}(-[A-Za-z]{2,4})?$/.test(segment);
  const rest = looksLikeLocale ? path.slice(segment.length + 1) : path;
  return `/${defaultLocale}${rest}`.replace(/\/+$/, '');
}
