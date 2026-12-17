import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { quotaText } from '../src/screens/talk/quotaText.ts';

const quota = (limit, remaining) => quotaText({ limit, remaining, unlocked: false });

test('the message limit is read from the server and agrees in number', () => {
  assert.match(quota(10, 3), /^Encore 3 messages gratuits sur 10\./);
  assert.match(quota(10, 1), /^Encore 1 message gratuit sur 10\./);
  assert.equal(quota(10, 0), 'Vos 10 messages gratuits sont utilisés.');
  assert.equal(quota(1, 0), 'Votre message gratuit est utilisé.');
  assert.doesNotMatch(quota(0, 0), /\d/);
});

test('unlock screens contain no price or duration of their own', () => {
  for (const name of ['UnlockScreen', 'UnlockStatusScreen']) {
    const source = readFileSync(`src/screens/talk/${name}.tsx`, 'utf8');
    assert.doesNotMatch(source, /\d+ (?:jours|F CFA)|days = \d/, name);
  }
});
