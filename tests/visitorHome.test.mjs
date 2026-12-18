import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../src/screens/home/${file}`, import.meta.url), 'utf8');

test('L’accueil visiteur ne lit ni n’enregistre rien sur la personne', () => {
  for (const file of ['VisitorHomeScreen.tsx', 'JournalInvitationScreen.tsx']) {
    const source = read(file);
    assert.doesNotMatch(source, /SecureStore|AsyncStorage|services\/|api\//, file);
    assert.doesNotMatch(source, /displayName|onCheckIn/, file);
  }
});

test('Il propose la respiration, l’annuaire, l’aide et le compte, sans ressource réservée', () => {
  const source = read('VisitorHomeScreen.tsx');
  for (const prop of ['onBreathe', 'onFindProfessional', 'onHelp', 'onCreateAccount', 'onLogin']) {
    assert.match(source, new RegExp(`\\{${prop}\\}`), prop);
  }
  assert.doesNotMatch(source, /ressource|questionnaire/i);
});

test('L’aide est toujours proposée, sur la bienvenue comme sur l’accueil visiteur', () => {
  assert.match(
    read('VisitorHomeScreen.tsx'),
    /<Button label="J’ai besoin d’aide maintenant" variant="help" onPress=\{onHelp\} \/>/,
  );
  const welcome = read('../onboarding/WelcomeScreen.tsx');
  // Avant le dessin et le titre : visible sans faire défiler.
  assert.ok(welcome.indexOf('<HelpButton onPress={onHelp}') > 0);
  assert.ok(welcome.indexOf('<HelpButton') < welcome.indexOf('<DuoIllustration'));
});

test('L’annuaire prévient seulement une personne sans compte', () => {
  assert.match(read('../directory/DirectoryScreen.tsx'), /visitor = false/);
  assert.match(read('../../navigation/VisitFlow.tsx'), /visitor=\{!props\.signedIn\}/);
});
