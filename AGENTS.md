# Notes for agents and contributors

This repo is the GitHub profile page. `README.md` is the product; everything else checks it.

## Rules for the README

- No employer or client names. `src/checks.ts` holds hashed names that tests reject.
- No city, state or other hint of where the owner lives.
- Every repo in the Work table links to `https://github.com/mitthoma/<name>`.

## Tests

Unit tests use vitest (`test/`). End-to-end tests use Playwright (`e2e/`): they render
`README.md` to HTML with `marked` and check the page in Chromium. Every change needs a
test that covers it.

## Development

```sh
npm ci                                   # install
npm run lint:md                          # markdownlint
npm run typecheck                        # tsc --noEmit
npm test                                 # vitest
npm run test:coverage                    # vitest with coverage (thresholds in vitest.config.ts)
npx playwright install chromium          # once
npm run test:e2e                         # Playwright
npm run render > /tmp/readme.html        # see the rendered README
```

CI runs Markdown lint, Typecheck, Unit tests, E2E on every PR, and Links on PRs and weekly.
