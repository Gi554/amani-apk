import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const screen = readFileSync(
  new URL('../src/screens/account/AccountScreen.tsx', import.meta.url),
  'utf8',
);

test('Mon espace affiche la version installée, et rien si elle est inconnue', () => {
  assert.match(screen, /\{versionLabel \? \(/);
  assert.match(screen, /\{versionLabel\}\s*<\/AmaniText>/);
  assert.doesNotMatch(screen, /\d+\.\d+\.\d+/);
});
