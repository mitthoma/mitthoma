import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { README_PATH, escapeHtml, readReadme, renderReadme } from '../src/render.ts';

describe('escapeHtml', () => {
  it('escapes the five HTML-significant characters', () => {
    expect(escapeHtml(`<a href="x">Tom & Jerry's</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;',
    );
  });

  it('escapes & first so entities are not double-decoded', () => {
    expect(escapeHtml('&lt;')).toBe('&amp;lt;');
  });

  it('leaves plain text alone', () => {
    expect(escapeHtml('plain text 123')).toBe('plain text 123');
  });
});

describe('renderReadme', () => {
  it('wraps the output in a full HTML document', () => {
    const html = renderReadme('# Hi');
    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<meta charset="utf-8">');
    expect(html).toContain('<main><h1>Hi</h1>');
    expect(html.trimEnd().endsWith('</html>')).toBe(true);
  });

  it('uses an escaped title', () => {
    expect(renderReadme('x', '<t>')).toContain('<title>&lt;t&gt;</title>');
    expect(renderReadme('x')).toContain('<title>README</title>');
  });

  it('renders GFM tables', () => {
    const html = renderReadme('| a | b |\n|---|---|\n| 1 | [x](https://x.test) |\n');
    expect(html).toContain('<table>');
    expect(html).toContain('<th>a</th>');
    expect(html).toContain('<td><a href="https://x.test">x</a></td>');
  });

  it('renders links, emphasis and paragraphs', () => {
    const html = renderReadme('Some *thing* and [a link](https://example.com).');
    expect(html).toContain('<em>thing</em>');
    expect(html).toContain('<a href="https://example.com">a link</a>');
    expect(html).toMatch(/<p>.*<\/p>/);
  });

  it('renders images as img tags', () => {
    expect(renderReadme('![alt text](https://x.test/a.png)')).toContain(
      '<img src="https://x.test/a.png" alt="alt text">',
    );
  });

  it('handles empty input', () => {
    expect(renderReadme('')).toContain('<main></main>');
  });

  it('returns a string synchronously', () => {
    expect(typeof renderReadme('text')).toBe('string');
  });
});

describe('readReadme', () => {
  it('points at the repo README', () => {
    expect(README_PATH.endsWith('README.md')).toBe(true);
  });

  it('reads the repo README by default', () => {
    expect(readReadme()).toMatch(/^# /);
  });

  it('reads a given path', () => {
    const dir = mkdtempSync(join(tmpdir(), 'readme-'));
    const file = join(dir, 'R.md');
    writeFileSync(file, '# Other\n');
    expect(readReadme(file)).toBe('# Other\n');
  });

  it('throws for a missing file', () => {
    expect(() => readReadme(join(tmpdir(), 'does-not-exist-readme.md'))).toThrow();
  });
});
