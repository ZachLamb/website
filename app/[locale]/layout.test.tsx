const { navigation } = vi.hoisted(() => ({
  navigation: {
    notFound: vi.fn(() => {
      throw new Error('NEXT_NOT_FOUND');
    }),
    redirect: vi.fn(() => {
      throw new Error('NEXT_REDIRECT');
    }),
  },
}));

vi.mock('next/navigation', () => ({
  notFound: navigation.notFound,
  redirect: navigation.redirect,
  usePathname: () => '/en',
}));

import LocaleLayout from './layout';

const renderFor = (locale: string) =>
  LocaleLayout({ children: null, params: Promise.resolve({ locale }) });

describe('LocaleLayout', () => {
  it('answers 404 for file requests that reach the locale segment, like /favicon.ico', async () => {
    await expect(renderFor('favicon.ico')).rejects.toThrow('NEXT_NOT_FOUND');
    await expect(renderFor('llms.txt')).rejects.toThrow('NEXT_NOT_FOUND');
    expect(navigation.redirect).not.toHaveBeenCalled();
  });

  it('still redirects an unknown locale without a dot to the home page', async () => {
    await expect(renderFor('xx')).rejects.toThrow('NEXT_REDIRECT');
    expect(navigation.redirect).toHaveBeenCalledWith('/');
  });
});
