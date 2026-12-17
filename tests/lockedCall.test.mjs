import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(`src/screens/call/${name}.tsx`, 'utf8');

test('the locked call mockup cannot receive or show an identity', () => {
  const source = read('LockedCallScreen');
  const props = /interface LockedCallScreenProps \{([\s\S]*?)\n\}/.exec(source)[1];
  assert.deepEqual([...props.matchAll(/^ {2}(\w+)\??:/gm)].map((match) => match[1]), [
    'onUnlock',
    'onDecline',
    'busy',
  ]);
  assert.doesNotMatch(source, /PersonScene|PersonPhoto|AmaniMark|callerName|photoUrl/);
  const visible = source.slice(source.indexOf('return ('));
  assert.doesNotMatch(visible.replace(/<\/?AmaniText/g, ''), /Amani|séance|spécialiste|santé/i);
});

test('an unavailable call never offers to answer', () => {
  assert.doesNotMatch(read('CallUnavailableScreen'), /label="(?:Répondre|Revenir dans la salle)/);
});
