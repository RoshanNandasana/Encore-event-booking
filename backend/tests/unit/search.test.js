import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { toPaise } from '../../src/utils/money.js';
import { escapeRegex, normalizeQuery, suggestQuery, tokenize, wordPrefixPattern } from '../../src/utils/search.js';

describe('search helpers', () => {
  it('trims, collapses spaces and ignores case', () => {
    assert.equal(normalizeQuery('  COLDPLAY    Concert '), 'coldplay concert');
  });

  it('limits very long input', () => {
    assert.equal(normalizeQuery('a'.repeat(500)).length, 100);
  });

  it('treats special characters literally', () => {
    assert.ok(new RegExp(escapeRegex('c++')).test('learn c++ today'));
  });

  it('drops filler words from natural phrases', () => {
    assert.deepEqual(tokenize('Arijit Singh events in Mumbai'), ['arijit', 'singh', 'mumbai']);
  });

  it('suggests a correction for a typo', () => {
    assert.equal(suggestQuery(['coldply'], ['coldplay', 'mumbai']), 'coldplay');
    assert.equal(suggestQuery(['raft'], ['devcraft', 'cricket']), null);
  });

  it('matches word-start prefixes without matching mid-word substrings', () => {
    const regex = new RegExp(wordPrefixPattern('cr'), 'i');
    assert.equal(regex.test('City Cricket Finals'), true);
    assert.equal(regex.test('Crishtmas Night'), true);
    assert.equal(regex.test('DevCraft Conference'), false);
    assert.equal(regex.test('Secret Acoustic'), false);
  });

  it('converts rupees to paise without float drift', () => {
    assert.equal(toPaise(19.99), 1999);
  });
});
