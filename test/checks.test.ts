import { describe, expect, it } from 'vitest';
import {
  DENIED_HASHES,
  LOCATION_ALLOWLIST,
  STATE_CODES,
  US_CITIES,
  US_STATES,
  findDenied,
  findLocations,
  phrases,
  sha256,
  words,
} from '../src/checks.ts';
import { readReadme } from '../src/render.ts';

describe('sha256', () => {
  it('matches a known digest', () => {
    expect(sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});

describe('words', () => {
  it('lower-cases and splits on anything that is not a letter or digit', () => {
    expect(words('Hello, World! A-B_c 42')).toEqual(['hello', 'world', 'a', 'b', 'c', '42']);
  });

  it('returns nothing for empty or punctuation-only text', () => {
    expect(words('')).toEqual([]);
    expect(words(' -- !! ')).toEqual([]);
  });
});

describe('phrases', () => {
  it('builds 1..3 word runs, spaced and joined', () => {
    const p = phrases('Acme Widget Corp Ltd');
    expect(p.has('acme')).toBe(true);
    expect(p.has('acme widget')).toBe(true);
    expect(p.has('acmewidget')).toBe(true);
    expect(p.has('acme widget corp')).toBe(true);
    expect(p.has('acmewidgetcorp')).toBe(true);
    expect(p.has('acme widget corp ltd')).toBe(false);
  });

  it('respects maxN', () => {
    expect([...phrases('a b c', 1)].sort()).toEqual(['a', 'b', 'c']);
  });

  it('is empty for empty text', () => {
    expect(phrases('').size).toBe(0);
  });
});

describe('findDenied', () => {
  const hashes = new Set([sha256('acme corp'), sha256('acmecorp'), sha256('foo')]);

  it('finds a denied phrase however it is spaced or cased', () => {
    expect(findDenied('I work at ACME Corp.', hashes)).toEqual(['acme corp', 'acmecorp']);
    expect(findDenied('acmecorp rocks', hashes)).toEqual(['acmecorp']);
    expect(findDenied('Acme-Corp', hashes)).toEqual(expect.arrayContaining(['acme corp', 'acmecorp']));
  });

  it('does not match inside a longer word', () => {
    expect(findDenied('food and football', hashes)).toEqual([]);
  });

  it('returns nothing for clean text', () => {
    expect(findDenied('nothing to see here', hashes)).toEqual([]);
  });

  it('ships a non-empty default list of 64-char hex hashes', () => {
    expect(DENIED_HASHES.size).toBeGreaterThan(0);
    for (const h of DENIED_HASHES) expect(h).toMatch(/^[0-9a-f]{64}$/);
  });

  it('uses the default list when none is given', () => {
    expect(findDenied('Senior engineer. Node and TypeScript.')).toEqual([]);
  });
});

describe('findLocations', () => {
  it('finds state names', () => {
    expect(findLocations('Moved to Texas last year')).toEqual(['Texas']);
  });

  it('finds multi-word states and cities', () => {
    expect(findLocations('From New Mexico, now in Kansas City')).toEqual(
      expect.arrayContaining(['New Mexico', 'Kansas City']),
    );
  });

  it('finds ", XX" state codes', () => {
    expect(findLocations('Based in Springfield, IL')).toEqual(['IL']);
    expect(findLocations('Springfield,OR')).toEqual(['OR']);
  });

  it('ignores two-letter words that are not after a comma', () => {
    expect(findLocations('OR the AI agent IN the loop')).toEqual([]);
  });

  it('needs a word boundary on both sides', () => {
    expect(findLocations('Texasville and Utahns and Ohioan')).toEqual([]);
    expect(findLocations('a (Utah) b')).toEqual(['Utah']);
  });

  it('is case-sensitive so ordinary words do not trip it', () => {
    expect(findLocations('the mesa trail, a phoenix rising')).toEqual([]);
  });

  it('removes allow-listed phrases first', () => {
    expect(findLocations('B.S., Indiana University Bloomington')).toEqual([]);
    expect(findLocations('Indiana University Bloomington, then Indiana')).toEqual(['Indiana']);
    expect(findLocations('Ohio State', ['Ohio State'])).toEqual([]);
  });

  it('returns sorted, unique names', () => {
    expect(findLocations('Utah, Ohio, Utah')).toEqual(['Ohio', 'Utah']);
  });

  it('has complete reference lists', () => {
    expect(US_STATES).toHaveLength(51);
    expect(STATE_CODES).toHaveLength(51);
    expect(new Set(US_CITIES).size).toBe(US_CITIES.length);
    expect(LOCATION_ALLOWLIST.length).toBeGreaterThan(0);
  });
});

describe('the README itself', () => {
  const md = readReadme();

  it('names no denied employer or client', () => {
    expect(findDenied(md)).toEqual([]);
  });

  it('says nothing about where the owner lives', () => {
    expect(findLocations(md)).toEqual([]);
  });
});
