# zachlamb.io

Zach Lamb's personal site, built with [Astro](https://astro.build/), [TypeScript](https://www.typescriptlang.org/) and [Tailwind CSS](https://tailwindcss.com/). The pages are plain HTML in six languages.

The painting behind the page comes from [Color Cycle](https://places.snacks-account.workers.dev). It starts as a still picture, and moves in browsers with WebGPU once the page has loaded. Its compiled engine and scenes are copies; see `src/painting/engine/SOURCE.md`.

## Development

```shell
npm install
npm run dev
```

The site runs at `http://localhost:3000`. Copy `.env.example` to `.env.local` to try the contact form.

## Scripts

| Command             | Description                                      |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Start the development server                     |
| `npm run build`     | Production build, in Vercel's format             |
| `npm run lint`      | Run ESLint                                       |
| `npm run format`    | Format with Prettier                             |
| `npm run typecheck` | Check types                                      |
| `npm test`          | Run unit tests with Vitest                       |
| `npm run test:e2e`  | Run browser tests on the last build (Playwright) |

GitHub's machines have no graphics chip, so they skip the browser tests of the moving painting and of the words' contrast over it. Run `npm run build && npm run test:e2e` on a computer with one before merging.

## Deployment

Hosted on [Vercel](https://vercel.com/). Merging to `main` puts the site live. Other branches and pull requests get no preview by themselves; to make one, check out the branch and run `npx vercel deploy`, which prints its address.
