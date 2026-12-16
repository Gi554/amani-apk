import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import {
  callSurfaceColors,
  darkColors,
  lightColors,
  moodWeave,
  nightSurfaceColors,
  surfaceOf,
} from '../src/theme/colors.ts';

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};
const readable = (name, text, background) =>
  assert.ok(contrast(text, background) >= 4.5, `${name} : ${contrast(text, background).toFixed(2)}`);

for (const [mode, colors] of Object.entries({ jour: lightColors, nuit: darkColors })) {
  test(`Les textes restent lisibles, ${mode}`, () => {
    for (const surface of ['paper', 'lavender', 'mango']) readable(surface, colors.ink, colors[surface]);
    for (const surface of ['paper', 'lavender']) {
      readable(`secondaire sur ${surface}`, colors.inkMuted, colors[surface]);
      readable(`accent sur ${surface}`, colors.accent, colors[surface]);
    }
    readable('action', colors.onAction, colors.action);
    readable('aide', colors.onHelp, colors.help);
    readable('onglet', colors.ink, colors.tabBar);
    readable('onglet ouvert', colors.accent, colors.tabSelected);
    for (const surface of [nightSurfaceColors, callSurfaceColors]) {
      readable('bande sombre', surface.ink, colors.night);
      readable('bande sombre, secondaire', surface.inkMuted, colors.night);
      readable('bouton de la bande sombre', surface.onAction, surface.action);
    }
  });
}

test('Aucune humeur du carnet ne prend la couleur de l’aide', () => {
  for (const { background, stroke } of Object.values(moodWeave)) {
    assert.ok(![background, stroke].includes(lightColors.help));
    assert.ok(contrast(background, stroke) >= 3);
  }
});

test('Les noms de couleurs de la V5 deviennent la couleur neutre', () => {
  assert.equal(surfaceOf('sky'), 'paper');
  assert.equal(surfaceOf('rose', 'lavender'), 'lavender');
  assert.equal(surfaceOf('night'), 'night');
});

test('Aucun code couleur hors du thème', () => {
  const files = readdirSync('src', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.tsx$/.test(entry.name))
    .map((entry) => `${entry.parentPath}/${entry.name}`);
  for (const file of files) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /['"]#[0-9a-f]{6}/i, file);
  }
});
