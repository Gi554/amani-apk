import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const folder = 'src/components/illustrations/friends';

test('Les personnages sont décoratifs et passent tous par le même cadre', () => {
  assert.match(readFileSync(`${folder}/Stage.tsx`, 'utf8'), /no-hide-descendants/);
  for (const file of readdirSync(folder).filter((name) => name !== 'Stage.tsx')) {
    assert.match(readFileSync(`${folder}/${file}`, 'utf8'), /<Stage /, file);
  }
});

test('Boucles et arrivées s’arrêtent quand le téléphone réduit les animations', () => {
  const source = readFileSync('src/animations/useAmbient.ts', 'utf8');
  assert.match(source, /if \(!active \|\| reduced !== false\) return;/);
  assert.match(source, /useState\(\(\) => reduced === false\)/);
  for (const file of readdirSync(folder)) {
    assert.doesNotMatch(readFileSync(`${folder}/${file}`, 'utf8'), /Animated\.loop/, file);
  }
});
