// @vitest-environment node
// Do the README files still tell the truth about the repo? They went stale once: d8b8717 deleted docs/*.md
// and left 22 links to them, and the data source moved to Finnhub while docs/ kept naming Alpha Vantage.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { expect, test } from 'vitest';

const DOCS = ['README.md', 'README.en.md', 'docs/README.md', 'docs/README.en.md', 'tools/README.md'];
const text = (file: string) => readFileSync(file, 'utf8');
const all = DOCS.map(text).join('\n');

const code = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => text(join('src', file)))
  .join('\n');
const envInCode = [...new Set([...code.matchAll(/process\.env\.([A-Z0-9_]+)/g)].map((m) => m[1]))];

const brokenLinks = (file: string) =>
  [...text(file).matchAll(/\]\((?!https?:|mailto:|#)([^)#\s]+)[^)]*\)/g)]
    .map((m) => m[1])
    .filter((link) => !existsSync(join(dirname(file), link)));

test('the language links between the README files work', () => {
  for (const file of DOCS.filter((f) => !f.startsWith('tools/'))) {
    expect(text(file)).toContain('](README.en.md)');
    expect(brokenLinks(file).filter((link) => link.includes('README'))).toEqual([]);
  }
});

test('tools/README.md has no broken link', () => {
  expect(brokenLinks('tools/README.md')).toEqual([]);
});

// True because the code reads none (2027-01-01): every upstream is keyless or uses the visitor's own key.
test('every env var the code reads is named in the docs', () => {
  expect(code).toContain('regularMarketPrice');
  expect(envInCode.filter((name) => !all.includes(name))).toEqual([]);
});

// KNOWN DRIFT. Each test states what the docs should say and fails today. Drop `.fails` with the fix.

test.fails('DRIFT: every relative link in the docs opens a file', () => {
  expect(DOCS.flatMap((file) => brokenLinks(file).map((link) => `${file} -> ${link}`))).toEqual([]);
});

test.fails('DRIFT: every API key the docs tell you to set is read by the code', () => {
  const inDocs = [...new Set([...all.matchAll(/^([A-Z0-9_]+_API_KEY)=/gm)].map((m) => m[1]))];
  expect(inDocs.filter((name) => !envInCode.includes(name))).toEqual([]);
});

test.fails('DRIFT: the README names the licence in LICENSE (PolyForm), not MIT', () => {
  expect(text('LICENSE')).toContain('PolyForm Noncommercial');
  expect(['README.md', 'README.en.md'].filter((file) => /MIT License/.test(text(file)))).toEqual([]);
});
