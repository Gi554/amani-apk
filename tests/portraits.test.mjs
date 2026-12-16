import assert from 'node:assert/strict';
import test from 'node:test';
import { lookIndexes } from '../src/components/people/nameIndex.ts';

const COUNTS = [6, 4, 3, 3];

test('Le même nom garde toujours le même portrait', () => {
  assert.deepEqual(lookIndexes('Nom Exemple', COUNTS), lookIndexes(' Nom Exemple ', COUNTS));
  for (const name of ['', 'A', 'Ɖɔ Exemple', 'Nom très long '.repeat(40)]) {
    lookIndexes(name, COUNTS).forEach((index, trait) => {
      assert.ok(Number.isInteger(index) && index >= 0 && index < COUNTS[trait], name);
    });
  }
});

test('Des noms longs utilisent toutes les variantes, et deux voisins se ressemblent rarement', () => {
  const people = Array.from({ length: 600 }, (_, index) =>
    lookIndexes(`Prénom Exemple Numéro ${index}`, COUNTS),
  );
  COUNTS.forEach((count, trait) => {
    assert.equal(new Set(people.map((look) => look[trait])).size, count);
  });
  const twins = people.filter((look, index) => index > 0 && String(look) === String(people[index - 1]));
  assert.ok(twins.length < 12, `${twins.length} voisins identiques`);
});
