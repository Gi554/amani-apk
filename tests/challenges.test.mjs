import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import {
  cowries,
  formatCount,
  missing,
  sessionProgress,
  share,
} from '../src/screens/challenges/cowries.ts';
import { challengeCatalog } from '../src/screens/challenges/catalog.ts';
import { cleanCode, inviteMessage } from '../src/screens/challenges/invite.ts';

const folder = 'src/screens/challenges';
const read = (file) => readFileSync(`${folder}/${file}`, 'utf8');

test('Les cauris s’écrivent en français', () => {
  assert.equal(formatCount(1020), '1\u00a0020');
  assert.equal(formatCount(1234567), '1\u00a0234\u00a0567');
  assert.equal(cowries(0), '0\u00a0cauri');
  assert.equal(cowries(1), '1\u00a0cauri');
  assert.equal(cowries(1500), '1\u00a0500\u00a0cauris');
});

test('La barre ne déborde jamais', () => {
  assert.equal(share(750, 1500), 0.5);
  assert.equal(share(9000, 1500), 1);
  assert.equal(share(-10, 1500), 0);
  assert.equal(share(10, 0), 0);
});

test('La séance offerte dit ce qu’il manque, puis qu’elle est prête', () => {
  assert.equal(missing(1020, 1500), 480);
  assert.equal(missing(2000, 1500), 0);
  assert.match(sessionProgress(1020, 1500), /^Encore 480\u00a0cauris/);
  assert.doesNotMatch(sessionProgress(1500, 1500), /Encore/);
});

test('Le prix, les gains et les dates viennent toujours de l’appelant', () => {
  for (const file of readdirSync(folder)) {
    const code = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(code, /1[\s\u00a0]?500|\b900\b|février|mars\b/, file);
  }
});

test('« Je ne peux pas attendre » mène à l’aide, sans condition', () => {
  assert.match(
    read('SessionReservedScreen.tsx'),
    /label="Je ne peux pas attendre" align="center" onPress=\{onHelp\}/,
  );
});

test('L’accueil ne montre les défis que si on les lui donne, et jamais après une journée lourde', () => {
  const home = readFileSync('src/screens/home/HomeScreen.tsx', 'utf8');
  assert.match(home, /challenges = null,/);
  assert.match(home, /challenges && !heavy \? <ChallengesBand/);
});

test('La séance à gagner est toujours annoncée comme spirituelle, sans remplacer un suivi', () => {
  assert.match(sessionProgress(0, 900), /spirituelle/);
  assert.match(sessionProgress(900, 900), /spirituelle/);
  for (const file of ['RewardsScreen.tsx', 'SessionWonScreen.tsx', 'SessionReservedScreen.tsx', 'ChallengesEndedScreen.tsx']) {
    assert.match(read(file), /spirituel/, file);
  }
  assert.match(read('SessionWonScreen.tsx'), /\{NOT_THERAPY\}/);
});

test('Aucun défi ne dépend de l’humeur, de l’aide ou de jours d’affilée', () => {
  for (const [key, { title, detail }] of Object.entries(challengeCatalog)) {
    assert.doesNotMatch(`${title} ${detail}`, /aller mieux|questionnaire|aide|affilée|d’alerte/i, key);
  }
});

test('Le message d’invitation donne le code et ne parle pas de santé', () => {
  const message = inviteMessage('ABC234', 'https://example.org');
  assert.match(message, /ABC234/);
  assert.match(message, /https:\/\/example\.org$/);
  assert.doesNotMatch(message, /santé|psy|soin|thérap|déprim/i);
  assert.doesNotMatch(inviteMessage('ABC234'), /undefined|\n$/);
  assert.equal(cleanCode(' abc 234 '), 'ABC234');
});

test('Le parrainage n’indique jamais qui a utilisé le code', () => {
  assert.match(read('InviteScreen.tsx'), /Vous ne saurez jamais qui a utilisé votre code/);
  assert.match(read('InviteCodeScreen.tsx'), /label="Continuer sans code"/);
});

test('La récompense annonce la consultation et le mois de messages, sans durée inventée', () => {
  for (const file of ['RewardsScreen.tsx', 'SessionWonScreen.tsx']) {
    assert.match(read(file), /consultation avec un référent spirituel/, file);
    assert.match(read(file), /1 mois pour lui écrire/, file);
    assert.doesNotMatch(read(file), /minutes/, file);
  }
  assert.match(read('referentValue.ts'), /spiritualPrice/);
});
