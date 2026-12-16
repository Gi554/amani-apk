import assert from 'node:assert/strict';
import test from 'node:test';
import { enumerate, topics } from '../src/screens/directory/topics.ts';

test('Une spécialité devient des étiquettes, sans vide ni doublon', () => {
  assert.deepEqual(topics('Anxiété, vie familiale'), ['Anxiété', 'Vie familiale']);
  assert.deepEqual(topics(' stress ; , Stress.'), ['Stress']);
  assert.deepEqual(topics('Psychologue clinicienne'), ['Psychologue clinicienne']);
  assert.deepEqual(topics(''), []);
});

test('Les langues se lisent comme une phrase', () => {
  assert.equal(enumerate([]), '');
  assert.equal(enumerate(['Fon']), 'Fon');
  assert.equal(enumerate(['Français', 'Fon', 'Yoruba']), 'Français, Fon et Yoruba');
});
