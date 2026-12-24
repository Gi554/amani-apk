import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { discs, DRAPE_COUNT, garland, ripples, sign } from '../src/components/season/lights.ts';
import { greeting } from '../src/screens/home/greeting.ts';
import {
  callSurfaceColors,
  darkColors,
  lightColors,
  nightSurfaceColors,
} from '../src/theme/colors.ts';
import {
  dark2027,
  festiveColors,
  light2027,
  nightSurface2027,
  pattern2027,
} from '../src/theme/edition2027.ts';
import { isNewYear, seasonAt } from '../src/theme/season.ts';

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

test('La tenue 2027 commence le 26 décembre et part seule après le 28 février', () => {
  assert.equal(seasonAt(new Date(2026, 11, 25, 23, 59)), null);
  assert.equal(seasonAt(new Date(2026, 11, 26)), '2027');
  assert.equal(seasonAt(new Date(2027, 1, 28, 23, 59, 59)), '2027');
  assert.equal(seasonAt(new Date(2027, 2, 1)), null);
  assert.equal(seasonAt(new Date(2027, 11, 31)), null);
});

test('« Bonne année » se dit seulement en janvier 2027', () => {
  assert.equal(isNewYear(new Date(2026, 11, 31, 23, 59)), false);
  assert.equal(isNewYear(new Date(2027, 0, 1)), true);
  assert.equal(isNewYear(new Date(2027, 0, 31, 23, 59)), true);
  assert.equal(isNewYear(new Date(2027, 1, 1)), false);
  const now = new Date(2027, 0, 8, 9);
  assert.equal(greeting(now, 'Awa', true), 'Bonne année, Awa.');
  assert.equal(greeting(now, 'Patient', true), 'Bonne année.');
  assert.equal(greeting(now, 'Awa'), 'Bonjour Awa.');
});

for (const [mode, colors, pattern] of [
  ['jour', { ...lightColors, ...light2027 }, pattern2027.light],
  ['nuit', { ...darkColors, ...dark2027 }, pattern2027.dark],
]) {
  test(`Les textes de l’édition restent lisibles, ${mode}`, () => {
    for (const surface of ['paper', 'lavender', 'mango']) readable(surface, colors.ink, colors[surface]);
    for (const surface of ['paper', 'lavender']) {
      readable(`secondaire sur ${surface}`, colors.inkMuted, colors[surface]);
      readable(`accent sur ${surface}`, colors.accent, colors[surface]);
    }
    readable('action', colors.onAction, colors.action);
    readable('aide', colors.onHelp, colors.help);
    readable('onglet ouvert', colors.onTabSelected, colors.tabSelected);
    for (const base of [nightSurfaceColors, callSurfaceColors]) {
      const surface = { ...base, ...nightSurface2027 };
      readable('barre', surface.ink, colors.tabBar);
      for (const name of ['paper', 'lavender', 'mango']) readable(`bande, ${name}`, surface.ink, surface[name]);
      readable('bande, secondaire', surface.inkMuted, colors.night);
      readable('bande, bouton', surface.onAction, surface.action);
      readable('bande, accent', surface.accent, colors.night);
    }
    for (const [paint, color] of Object.entries(pattern)) readable(`motif ${paint}`, colors.ink, color);
    readable('bienvenue', lightColors.ink, festiveColors.gold);
  });
}

test('L’édition ne change jamais la couleur de l’aide', () => {
  for (const palette of [light2027, dark2027, nightSurface2027]) {
    assert.ok(!('help' in palette) && !('onHelp' in palette));
  }
});

test('Aucun décor de saison sur les écrans d’aide', () => {
  const screens = readdirSync('src/screens/help')
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => [file, readFileSync(`src/screens/help/${file}`, 'utf8')])
    .filter(([, source]) => source.includes('<Screen'));
  assert.equal(screens.length, 4);
  for (const [file, source] of screens) assert.match(source, /<Screen plain\b/, file);
});

test('Les lumières tiennent dans leur cadre et ne changent pas d’un affichage à l’autre', () => {
  for (let drape = 0; drape < DRAPE_COUNT; drape += 1) {
    const { bulbs } = garland(drape);
    assert.ok(bulbs.length >= 9);
    for (const [x, y] of bulbs) assert.ok(x > -10 && x < 424 && y > 0 && y < 60, `${drape} : ${x}, ${y}`);
  }
  assert.equal(sign.length, 4);
  sign.forEach(({ bulbs }, index) => {
    assert.ok(bulbs.length >= 12);
    for (const [x, y] of bulbs) {
      assert.ok(x >= index * 124 && x <= index * 124 + 100 && y >= 0 && y <= 160);
    }
  });
  assert.deepEqual(ripples(412, 112), ripples(412, 112));
  assert.equal(discs([[1, 2], [3, 4]], 5).match(/M/g).length, 2);
});

test('Rien ne clignote : seule la voix de la bienvenue bouge en boucle', () => {
  const folder = 'src/components/season';
  for (const file of readdirSync(folder).filter((name) => name !== 'FacesScene.tsx')) {
    assert.doesNotMatch(readFileSync(`${folder}/${file}`, 'utf8'), /Animated\.loop|useCycle/, file);
  }
  const opening = readFileSync('src/screens/opening/Opening2027.tsx', 'utf8');
  assert.doesNotMatch(opening, /loop|useCycle/);
  assert.match(opening, /if \(reduced\) \{/);
});
