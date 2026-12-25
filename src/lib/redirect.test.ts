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
