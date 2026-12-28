import { redirects } from '../../vercel.json';
import { redirectFor } from './redirect';

describe('redirectFor', () => {
  it.each([
    ['no cookie and no header', undefined, null, '/en'],
    ['de-DE,en;q=0.9', undefined, 'de-DE,en;q=0.9', '/de'],
    ['es-ES', undefined, 'es-ES', '/es'],
    ['a valid cookie over the header', 'ja', 'de', '/ja'],
    ['the header when the cookie is invalid', 'xx', 'it', '/it'],
    ['the first supported language listed', undefined, 'fr,it;q=0.5', '/it'],
  ])('sends "/" to the right language: %s', (_, cookie, header, expected) => {
    expect(redirectFor('/', cookie, header)).toBe(expected);
  });

  it.each([
    ['/fr/about', '/en/about'],
    ['/fr/privacy', '/en/privacy'],
    ['/pt-BR', '/en'],
    ['/privacy', '/en/privacy'],
    ['/foo/bar', '/en/foo/bar'],
    ['/en/', '/en'],
  ])('keeps the rest of the path: %s', (path, expected) => {
    expect(redirectFor(path, undefined, null)).toBe(expected);
  });

  it.each(['//evil', '//evil.com', '/fr//evil', '/\\evil', '///'])(
    'never leaves the site: %s',
    (path) => {
      expect(redirectFor(path, undefined, null) ?? '/en').toMatch(/^\/en/);
    },
  );

  it.each(['/llms.txt', '/favicon.ico', '/api/nope', '/en/nope'])('answers 404: %s', (path) => {
    expect(redirectFor(path, undefined, null)).toBeNull();
  });
});

/** Vercel answers most visits to "/" itself, from the nearest city, and leaves the rest to redirectFor. */
describe('the redirects in vercel.json', () => {
  const byLanguage = redirects.filter(({ source }) => source === '/');
  const answer = (header: string) =>
    byLanguage.find(({ has }) => new RegExp(`^${has![0]!.value}$`).test(header))?.destination;

  it.each(['en', 'en-US,en;q=0.9', 'de-DE,en;q=0.9', 'es;q=0.8', 'it', 'ja-JP', 'zh-CN,zh;q=0.9'])(
    'agree with redirectFor: %s',
    (header) => {
      expect(answer(header)).toBe(redirectFor('/', undefined, header));
    },
  );

  it.each(['fr,it;q=0.5', 'enm', '*', 'fr-FR'])('leave to redirectFor: %s', (header) => {
    expect(answer(header)).toBeUndefined();
  });

  it('send links to the old PDF to the resume page', () => {
    const old = redirects.find(({ source }) => source === '/zach-lamb-resume.pdf');
    expect(old?.destination).toBe('/en/resume');
  });

  it('leave a remembered language to redirectFor', () => {
    for (const { missing } of byLanguage) {
      expect(missing).toEqual([{ type: 'cookie', key: 'NEXT_LOCALE' }]);
    }
  });
});
