import { CATEGORY_KEYWORDS, LIMITS } from '../config/constants.js';

const FILLER_WORDS = new Set(['in', 'at', 'the', 'event', 'events', 'show', 'shows', 'near', 'for']);

export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const wordPrefixPattern = (token) => `(?:^|[^a-z0-9])${escapeRegex(token)}`;

export const normalizeQuery = (raw) =>
  typeof raw === 'string' ? raw.slice(0, LIMITS.maxSearchLength).replace(/\s+/g, ' ').trim().toLowerCase() : '';

export const tokenize = (raw) => {
  const words = normalizeQuery(raw).split(' ').filter(Boolean);
  const meaningful = words.filter((word) => !FILLER_WORDS.has(word));
  return meaningful.length ? meaningful : words;
};

export const buildSearchText = ({ name, venue, city, category, code }) => {
  const base = [name, venue, city, code, CATEGORY_KEYWORDS[category] ?? category].join(' ').toLowerCase();
  return `${base} ${base.replace(/-/g, ' ')}`;
};

export function editDistance(first, second) {
  let previous = Array.from({ length: second.length + 1 }, (_, index) => index);
  for (let i = 1; i <= first.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= second.length; j += 1) {
      const cost = first[i - 1] === second[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[second.length];
}

export function suggestQuery(tokens, vocabulary) {
  let changed = false;
  const corrected = tokens.map((token) => {
    if (token.length < 4 || vocabulary.some((word) => word.startsWith(token))) return token;
    const allowed = token.length > 6 ? 2 : 1;
    const match = vocabulary
      .map((word) => ({ word, distance: editDistance(token, word) }))
      .filter((candidate) => candidate.distance <= allowed)
      .sort((a, b) => a.distance - b.distance)[0];
    if (!match) return token;
    changed = true;
    return match.word;
  });
  return changed ? corrected.join(' ') : null;
}
