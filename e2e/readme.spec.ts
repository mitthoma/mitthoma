import { expect, test } from '@playwright/test';
import { findDenied, findLocations } from '../src/checks.ts';
import { readReadme, renderReadme } from '../src/render.ts';

const html = renderReadme(readReadme(), 'mitthoma');

test.beforeEach(async ({ page }) => {
  // The README is rendered offline; nothing should go to the network.
  await page.route('**/*', (route) => route.abort());
  await page.setContent(html, { waitUntil: 'domcontentloaded' });
});

test('has exactly one top-level heading', async ({ page }) => {
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).not.toBeEmpty();
});

test('has the Work, Background sections', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 2, name: 'Work' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Background' })).toBeVisible();
});

test('every product in the table links to its repo', async ({ page }) => {
  const table = page.locator('h2:has-text("Work") ~ table').first();
  await expect(table).toBeVisible();
  await expect(table.locator('thead th')).toHaveText(['Repo', 'What it is', 'Status']);

  const rows = table.locator('tbody tr');
  const count = await rows.count();
  expect(count).toBeGreaterThan(0);

  const seen = new Set<string>();
  for (let i = 0; i < count; i++) {
    const cell = rows.nth(i).locator('td').first();
    const link = cell.locator('a');
    await expect(link, `row ${i + 1} has no link`).toHaveCount(1);
    const name = (await link.innerText()).trim();
    expect(name, `row ${i + 1} link text`).not.toBe('');
    await expect(link).toHaveAttribute('href', `https://github.com/mitthoma/${name}`);
    expect(seen.has(name), `${name} listed twice`).toBe(false);
    seen.add(name);
    await expect(rows.nth(i).locator('td').nth(1)).not.toBeEmpty();
    await expect(rows.nth(i).locator('td').nth(2)).not.toBeEmpty();
  }
});

test('every link is absolute https and has text', async ({ page }) => {
  const links = page.locator('a');
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const a = links.nth(i);
    await expect(a).toHaveAttribute('href', /^https:\/\/[^\s]+$/);
    expect((await a.innerText()).trim()).not.toBe('');
  }
});

test('no broken image tags', async ({ page }) => {
  const images = page.locator('img');
  const count = await images.count();
  for (let i = 0; i < count; i++) {
    const img = images.nth(i);
    await expect(img).toHaveAttribute('src', /^https:\/\/\S+$/);
    await expect(img).toHaveAttribute('alt', /\S/);
  }
  // Raw image markdown or HTML that failed to render would show up as text.
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/!\[[^\]]*\]\(/);
  expect(text).not.toMatch(/<img\b/i);
});

test('names no employer or client', async ({ page }) => {
  const text = await page.locator('main').innerText();
  expect(findDenied(text)).toEqual([]);
  // Hrefs too, in case a name only appears in a URL.
  const hrefs = await page.locator('a').evaluateAll((els) => els.map((a) => a.getAttribute('href') ?? ''));
  expect(findDenied(hrefs.join(' '))).toEqual([]);
});

test('says nothing about where the owner lives', async ({ page }) => {
  const text = await page.locator('main').innerText();
  expect(findLocations(text)).toEqual([]);
});

test('renders with no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setContent(html, { waitUntil: 'domcontentloaded' });
  expect(errors).toEqual([]);
});
