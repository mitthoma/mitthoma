import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

export const README_PATH = fileURLToPath(new URL('../README.md', import.meta.url));

export function readReadme(path: string = README_PATH): string {
  return readFileSync(path, 'utf8');
}

/** Render GitHub-flavoured markdown to a standalone HTML page. */
export function renderReadme(markdown: string, title = 'README'): string {
  const body = marked.parse(markdown, { async: false, gfm: true });
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    `<title>${escapeHtml(title)}</title>`,
    '</head>',
    `<body><main>${body}</main></body>`,
    '</html>',
  ].join('\n');
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
