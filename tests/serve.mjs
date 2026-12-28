// Serves the Vercel build locally: its files, its security headers, and its function for the rest.
// `astro preview` does not support the Vercel adapter, and `astro dev` leaves the content policy out.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { gzipSync } from 'node:zlib';

const PORT = Number(process.env.PORT ?? 3000);
const out = path.resolve('.vercel/output');
const { default: app } = await import(`${out}/_functions/entry.mjs`);
const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  css: 'text/css',
  wasm: 'application/wasm',
  webp: 'image/webp',
  avif: 'image/avif',
  jpg: 'image/jpeg',
  png: 'image/png',
  woff2: 'font/woff2',
  txt: 'text/plain',
  xml: 'application/xml',
  pdf: 'application/pdf',
  br: 'application/octet-stream',
};

/** Safari would look for this server's files over https, which it doesn't have. */
const overHttp = (headers) => {
  const csp = 'content-security-policy';
  if (!headers[csp]) return headers;
  return { ...headers, [csp]: headers[csp].replace(/upgrade-insecure-requests;?/, '') };
};

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const file = [pathname, `${pathname}/index.html`]
    .map((name) => path.join(out, 'static', path.normalize(name)))
    .find((name) => existsSync(name) && statSync(name).isFile());
  if (file) {
    const type = TYPES[path.extname(file).slice(1)] ?? 'application/octet-stream';
    // Read each time: a new build has new hashes, and with the old ones its styles would be blocked.
    const { routes } = JSON.parse(readFileSync(`${out}/config.json`, 'utf8'));
    const policy = routes.find((route) => route.src === pathname)?.headers ?? {};
    const text = /text|xml|wasm/.test(type);
    res.writeHead(200, {
      'content-type': type,
      ...overHttp(policy),
      ...(text && { 'content-encoding': 'gzip' }),
      ...(file.endsWith('.br') && { 'content-encoding': 'br' }), // As vercel.json does.
    });
    res.end(text ? gzipSync(readFileSync(file)) : readFileSync(file));
    return;
  }
  const request = new Request(`http://localhost:3000${req.url}`, {
    method: req.method,
    headers: Object.entries(req.headers).map(([name, value]) => [name, String(value)]),
    ...(req.method === 'POST' && { body: Readable.toWeb(req), duplex: 'half' }),
  });
  const response = await app.fetch(request);
  res.writeHead(response.status, overHttp(Object.fromEntries(response.headers)));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
