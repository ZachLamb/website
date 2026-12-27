import { existsSync } from 'node:fs';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';

// The contact route reads process.env, as it does on Vercel.
if (existsSync('.env.local')) process.loadEnvFile('.env.local');

export default defineConfig({
  site: 'https://zachlamb.io',
  trailingSlash: 'never',
  server: { port: 3000 },
  adapter: vercel({ staticHeaders: true }),
  vite: { plugins: [tailwindcss()] },
  // One request fewer before the first paint; the styles are small.
  build: { inlineStylesheets: 'always' },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Jersey 15',
      cssVariable: '--font-jersey',
      fallbacks: ['sans-serif'],
      options: {
        variants: [{ src: ['./src/assets/fonts/jersey15.woff2'], weight: 400, style: 'normal' }],
      },
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Figtree',
      cssVariable: '--font-figtree',
      weights: ['300 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com",
        "worker-src 'self' blob:",
        "object-src 'none'",
        'upgrade-insecure-requests',
      ],
      // The painting's engine is WebAssembly. This does not allow eval() of JavaScript.
      scriptDirective: {
        resources: ["'self'", "'wasm-unsafe-eval'", 'https://va.vercel-scripts.com'],
      },
    },
  },
});
