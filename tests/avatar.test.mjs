import assert from 'node:assert/strict';
import test from 'node:test';
import {
  avatarCharacters,
  avatarColors,
  avatarExtras,
  avatarId,
  defaultAvatar,
  readAvatar,
  surpriseAvatar,
} from '../src/components/people/avatar.ts';

test('Chaque mélange s’enregistre puis se relit à l’identique, en 50 caractères au plus', () => {
  const ids = new Set();
  for (const character of avatarCharacters) {
    for (const color of avatarColors) {
      for (const extra of avatarExtras) {
        const id = avatarId({ character, color, extra });
        assert.ok(id.length <= 50, id);
        assert.deepEqual(readAvatar(id), { character, color, extra });
        ids.add(id);
      }
    }
  }
  assert.equal(ids.size, avatarCharacters.length * avatarColors.length * avatarExtras.length);
});

test('Une valeur inconnue donne le personnage par défaut', () => {
  for (const id of [null, undefined, '', 'default_patient_1', 'amani_sun', 'amani_sun_red_none', 'amani_sun_lilac_none_x']) {
    assert.deepEqual(readAvatar(id), defaultAvatar);
  }
});

test('« Au hasard » change toujours de personnage', () => {
  for (const character of avatarCharacters) {
    for (const value of [0, 0.5, 0.999]) {
      const next = surpriseAvatar({ ...defaultAvatar, character }, () => value);
      assert.notEqual(next.character, character);
      assert.deepEqual(readAvatar(avatarId(next)), next);
    }
  }
});
