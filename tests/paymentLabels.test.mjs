import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { formatPrice, formatRecordedPrice } from '../src/components/text/formatPrice.ts';

const plain = (text) => text.replace(/\s/g, ' ');

test('a recorded payment never gets a guessed currency', () => {
  assert.equal(plain(formatRecordedPrice('10000.00', 'XOF')), '10 000 F CFA');
  assert.equal(plain(formatRecordedPrice('10000.00', null)), '10 000');
  assert.equal(plain(formatRecordedPrice('12.50', 'EUR')), '12,50 EUR');
  assert.equal(plain(formatPrice('10000.00', 'XOF')), '10 000 F CFA');
});

test('an uncertain payment never offers to pay again', () => {
  const screen = readFileSync('src/screens/booking/PaymentStatusScreen.tsx', 'utf8');
  const labels = [...screen.matchAll(/(?:retry: '|label="|label=\{paid \? ')([^'"]+)/g)].map((m) => m[1]);
  assert.ok(labels.includes('Voir mes paiements'));
  assert.equal(labels.some((label) => /payer/i.test(label)), false);
});
