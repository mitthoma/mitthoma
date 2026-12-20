import { createHash } from 'node:crypto';

/**
 * Names that must never appear on the profile. Stored as SHA-256 hashes of
 * lower-cased phrases so the list itself doesn't publish them.
 */
export const DENIED_HASHES: ReadonlySet<string> = new Set([
  '0985ccecdddeeb14579add93607fb84b208a687c10b7fb679ae983bd31b30626',
  '9cb8cbd5a6d59ffdf6864aa6e70cc4391cc89c04363e2dfa8d9ee82f61d79aed',
  '2f265c7463ad289004e63454cc44c4c3b76c3079e0b1153d4eb03fd52b719060',
  '88c4169907937d04c20b33702bd04f1fb3de9780fd1e71ff5dd22bf3c640826d',
  'e79afbc118f62c69ce6955da55396a49f466eddb05bdaf2e4e15c3e93c715131',
  'b97dbf357130f738946acaebb6b09433d358dd7f9bcfbbbe540b132852159c13',
]);

export function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

export function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

/** Every run of 1..maxN consecutive words, both space-joined and run together. */
export function phrases(text: string, maxN = 3): Set<string> {
  const w = words(text);
  const out = new Set<string>();
  for (let i = 0; i < w.length; i++) {
    for (let n = 1; n <= maxN && i + n <= w.length; n++) {
      const slice = w.slice(i, i + n);
      out.add(slice.join(' '));
      out.add(slice.join(''));
    }
  }
  return out;
}

/** Phrases in `text` whose hash is on the deny list. */
export function findDenied(text: string, hashes: ReadonlySet<string> = DENIED_HASHES): string[] {
  return [...phrases(text)].filter((p) => hashes.has(sha256(p)));
}

export const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
  'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
  'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
  'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
  'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
  'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia',
  'Wisconsin', 'Wyoming', 'District of Columbia',
] as const;

export const STATE_CODES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
  'VA', 'WA', 'WV', 'WI', 'WY', 'DC',
] as const;

/** The 50 largest U.S. cities plus a few common nicknames. */
export const US_CITIES = [
  'New York City', 'NYC', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
  'San Antonio', 'San Diego', 'Dallas', 'Jacksonville', 'Fort Worth', 'San Jose', 'Austin',
  'Charlotte', 'Columbus', 'Indianapolis', 'San Francisco', 'Seattle', 'Denver',
  'Oklahoma City', 'Nashville', 'Washington, D.C.', 'El Paso', 'Las Vegas', 'Boston',
  'Detroit', 'Portland', 'Louisville', 'Memphis', 'Baltimore', 'Milwaukee', 'Albuquerque',
  'Tucson', 'Fresno', 'Sacramento', 'Mesa', 'Atlanta', 'Kansas City', 'Colorado Springs',
  'Omaha', 'Raleigh', 'Miami', 'Virginia Beach', 'Long Beach', 'Oakland', 'Minneapolis',
  'Bakersfield', 'Tulsa', 'Tampa', 'Arlington', 'Orlando', 'Brooklyn', 'Bay Area',
] as const;

/** Phrases that contain a place name but don't say where someone lives. */
export const LOCATION_ALLOWLIST = ['Indiana University Bloomington'] as const;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** City, state and ", XX" state-code mentions in `text`, after removing allow-listed phrases. */
export function findLocations(
  text: string,
  allow: readonly string[] = LOCATION_ALLOWLIST,
): string[] {
  let t = text;
  for (const a of allow) t = t.split(a).join(' ');
  const found = new Set<string>();
  for (const name of [...US_STATES, ...US_CITIES]) {
    const re = new RegExp(`(^|[^A-Za-z])${escapeRegExp(name)}(?![A-Za-z])`);
    if (re.test(t)) found.add(name);
  }
  const codes = new RegExp(`,\\s*(${STATE_CODES.join('|')})\\b`, 'g');
  for (const m of t.matchAll(codes)) found.add(m[1]!);
  return [...found].sort();
}
