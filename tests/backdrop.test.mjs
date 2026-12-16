import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { cover, tiles } from '../src/components/backdrop/shapes.ts';
import { darkColors, lightColors, patternColors } from '../src/theme/colors.ts';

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

test('Les motifs couvrent tout l’écran, sur un petit téléphone comme sur une tablette', () => {
  for (const [name, tile] of Object.entries(tiles)) {
    for (const [width, height] of [[360, 640], [412, 892], [800, 1280]]) {
      const motifs = cover(tile, width, height);
      for (let left = 0; left < width; left += 180) {
        for (let top = 0; top < height; top += 180) {
          assert.ok(
            motifs.some(({ x, y }) => Math.abs(x - left - 90) < 180 && Math.abs(y - top - 90) < 180),
            `${name} ${width}×${height} : vide en ${left}, ${top}`,
          );
        }
      }
    }
  }
});

test('Un titre reste lisible même posé sur un motif à pleine opacité', () => {
  for (const [scheme, colors] of Object.entries({ light: lightColors, dark: darkColors })) {
    for (const palette of Object.values(patternColors[scheme])) {
      for (const [paint, color] of Object.entries(palette)) {
        assert.ok(contrast(colors.ink, color) >= 4.5, `${scheme} ${paint}`);
      }
    }
  }
});

test('L’aide, les appels et les paiements gardent un fond uni', () => {
  const plain = [
    ...['help', 'call'].flatMap((folder) =>
      readdirSync(`src/screens/${folder}`).map((file) => `src/screens/${folder}/${file}`),
    ),
    'src/screens/booking/PaymentScreen.tsx',
    'src/screens/booking/PaymentPendingScreen.tsx',
    'src/screens/account/PaymentsScreen.tsx',
    'src/screens/account/ReceiptScreen.tsx',
    'src/screens/account/ClaimScreen.tsx',
  ];
  for (const file of plain) assert.doesNotMatch(readFileSync(file, 'utf8'), /backdrop/, file);
});

test('Un écran à motifs a toujours une bande qui occupe la hauteur restante', () => {
  const files = readdirSync('src/screens', { recursive: true })
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => [file, readFileSync(`src/screens/${file}`, 'utf8')])
    .filter(([, source]) => /backdrop=/.test(source));
  assert.ok(files.length > 15);
  for (const [file, source] of files) {
    // Une liste ou un jeu remplit déjà l'écran.
    if (/scroll=\{false\}/.test(source)) continue;
    assert.match(source, /<Band[^>]*\bgrow\b/, file);
  }
});

test('Une photo absente est remplacée par un dessin, jamais par celui de la personne elle-même', () => {
  const account = readFileSync('src/screens/account/AccountScreen.tsx', 'utf8');
  assert.match(account, /AnonymousPortrait/);
  assert.doesNotMatch(account, /PersonPhoto|PersonBust|PersonScene/);
});
