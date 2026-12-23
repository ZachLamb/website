import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Analytics } from '@vercel/analytics/react';
import { siteConfig } from '@/data/site';
import { socialLinks } from '@/data/social';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { TrailRail } from '@/components/ui/TrailRail';
import { BackToTopButton } from '@/components/ui/BackToTopButton';
import { LocaleProvider } from '@/components/providers/LocaleProvider';
import { MotionProvider } from '@/components/providers/MotionProvider';
import { getMessages, isValidLocale, locales, type Locale } from '@/lib/i18n';
import { toJsonLd } from '@/lib/json-ld';

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

// Prerender every supported locale at build time so Vercel serves static HTML
// from CDN instead of on-demand SSR. Invalid locales still fall through to the
// runtime redirect below.
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return {};
  }
  const messages = getMessages(locale as Locale);
  const canonical = locale === 'en' ? siteConfig.url : `${siteConfig.url}/${locale}`;
  return {
    metadataBase: new URL(siteConfig.url),
    title: `${messages.site.name} | ${messages.site.title}`,
    description: messages.site.description,
    alternates: {
      canonical,
      languages: Object.fromEntries(
        locales.map((loc) => [loc, loc === 'en' ? siteConfig.url : `${siteConfig.url}/${loc}`]),
      ) as Record<string, string>,
    },
    openGraph: {
      title: `${messages.site.name} | ${messages.site.title}`,
      description: messages.site.description,
      url: canonical,
      siteName: messages.site.name,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${messages.site.name} | ${messages.site.title}`,
      description: messages.site.description,
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    // The proxy skips paths with a dot, so requests for files like
    // /favicon.ico or /llms.txt land here with the filename as the locale.
    // Those are missing files, not mistyped locales: answer 404 instead of
    // redirecting them to the home page.
    if (locale.includes('.')) notFound();
    redirect('/');
  }
  const messages = getMessages(locale as Locale);
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person' as const,
    name: messages.site.name,
    url: siteConfig.url,
    jobTitle: messages.site.title,
    description: messages.site.description,
    sameAs: socialLinks.map((l) => l.url),
  };

  return (
    <LocaleProvider locale={locale as Locale} messages={messages}>
      <MotionProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(personJsonLd) }}
        />
        <a
          href="#main-content"
          className="focus:bg-blaze focus:text-paper sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:px-4 focus:py-2"
        >
          {messages.common.skipToContent}
        </a>
        {/* Scroll reveals start hidden and are shown by script. Without
            scripts, show everything. */}
        <noscript>
          <style>{'.reveal{opacity:1!important;transform:none!important}'}</style>
        </noscript>
        <Navbar />
        <TrailRail />
        <main id="main-content">{children}</main>
        <Footer year={new Date().getFullYear()} />
        <BackToTopButton />
        <Analytics />
      </MotionProvider>
    </LocaleProvider>
  );
}
