import assert from 'node:assert/strict';
import test from 'node:test';
import { greeting, isEvening } from '../src/screens/home/greeting.ts';

const at = (hours, minutes = 0) => new Date(2026, 11, 16, hours, minutes);

test('L’accueil salue selon l’heure du téléphone', () => {
  assert.equal(greeting(at(5), 'Adé'), 'Bonjour Adé.');
  assert.equal(greeting(at(17, 59), 'Adé'), 'Bonjour Adé.');
  assert.equal(greeting(at(18), 'Adé'), 'Bonsoir Adé.');
  assert.equal(greeting(at(2), 'Adé'), 'Bonsoir Adé.');
  assert.equal(isEvening(at(12)), false);
});

test('Sans nom connu, il salue sans en inventer un', () => {
  for (const name of ['', '  ', 'Bonjour', 'Patient']) {
    assert.equal(greeting(at(9), name), 'Bonjour.');
  }
});
