import test from 'node:test';
import assert from 'node:assert/strict';
import { alertBadges, alertCopy, countdownLabel } from '../src/screens/help/alertCopy.ts';

const states = ['sending', 'waiting', 'acknowledged', 'unavailable', 'unconfirmed'];
const details = { person: 'Personne fictive', escalations: 0, canWrite: false, late: false };
const all = (state, change) => {
  const { title, text } = alertCopy(state, { ...details, ...change });
  return [alertBadges[state], title, text].join(' ');
};

test('only a confirmed alert is described as received', () => {
  for (const state of ['sending', 'unavailable', 'unconfirmed']) {
    assert.doesNotMatch(all(state), /a reçu votre alerte|alerte reçue|prise en charge/i, state);
  }
  assert.match(all('waiting'), /Alerte reçue/);
  assert.match(all('waiting'), /Pas encore de réponse/);
  assert.doesNotMatch(all('waiting'), /prise en charge/i);
  assert.match(all('acknowledged'), /prise en charge/);
  assert.equal(new Set(states.map((state) => alertBadges[state])).size, states.length);
});

test('no delay or phone number is written in the help texts', () => {
  for (const state of states) {
    for (const change of [{}, { escalations: 1 }, { late: true }, { canWrite: true }]) {
      assert.doesNotMatch(all(state, change), /\d|(?:deux|cinq|dix) minutes|heure/, state);
    }
  }
});

test('the countdown is read correctly', () => {
  assert.equal(countdownLabel(5), 'Envoi dans 5 secondes');
  assert.equal(countdownLabel(1), 'Envoi dans 1 seconde');
});
