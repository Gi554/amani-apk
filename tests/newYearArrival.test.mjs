import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { goals, MAX_GOALS, toggleGoal } from '../src/screens/newyear/goals.ts';
import {
  addPoint,
  isStroke,
  MAX_POINTS,
  readyStrokes,
  strokePath,
} from '../src/screens/newyear/stroke.ts';

const read = (file) => readFileSync(`src/screens/newyear/${file}`, 'utf8');

test('On choisit jusqu’à trois objectifs, et on peut toujours en retirer', () => {
  let selected = [];
  for (const { key } of goals.slice(0, MAX_GOALS)) selected = toggleGoal(selected, key);
  assert.equal(selected.length, 3);
  assert.equal(toggleGoal(selected, goals[4].key), selected);
  assert.deepEqual(toggleGoal(selected, goals[1].key), [goals[0].key, goals[2].key]);
  assert.equal(new Set(goals.map(({ key }) => key)).size, goals.length);
});

test('Le trait reste dans la surface et ne grossit pas sans fin', () => {
  assert.deepEqual(addPoint([], -4, 9), [{ x: 0.03, y: 0.97 }]);
  const one = addPoint([], 0.5, 0.5);
  assert.equal(addPoint(one, 0.501, 0.5), one, 'un doigt immobile n’ajoute rien');
  let stroke = [];
  for (let i = 0; i < 2000; i += 1) stroke = addPoint(stroke, i % 2 ? 0.2 : 0.8, 0.5);
  assert.equal(stroke.length, MAX_POINTS);
});

test('Un appui n’est pas un trait, les traits prêts en sont', () => {
  assert.equal(isStroke([]), false);
  assert.equal(isStroke(addPoint([], 0.5, 0.5)), false);
  for (const stroke of Object.values(readyStrokes)) {
    assert.ok(isStroke(stroke));
    for (const { x, y } of stroke) assert.ok(x > 0 && x < 1 && y > 0 && y < 1);
  }
});

test('Le même trait se redessine à toutes les tailles', () => {
  assert.equal(strokePath([], 300, 200), '');
  const path = strokePath([{ x: 0, y: 0 }, { x: 0.5, y: 1 }, { x: 1, y: 0 }], 300, 200);
  assert.equal(path, 'M0 0Q150 200 225 100L300 0');
  assert.doesNotMatch(strokePath(readyStrokes.lively, 364, 291), /NaN|undefined/);
});

test('Chaque étape garde l’aide visible et peut être passée', () => {
  for (const file of ['FirstLineScreen.tsx', 'GoalsScreen.tsx']) {
    assert.match(read(file), /<StepHeader step=\{\d\} onHelp=\{onHelp\}/, file);
    assert.match(read(file), /label="Passer"/, file);
  }
  assert.match(read('YearLitScreen.tsx'), /label="Continuer sans compte"/);
  assert.match(read('StepHeader.tsx'), /<HelpButton/);
});

test('L’écran ne promet de garder le trait que si le compte le garde vraiment', () => {
  const [, kept, lost] = read('YearLitScreen.tsx').match(
    /\{accountKeeps \? \(([\s\S]*?)\) : \(([\s\S]*?)\)\}/,
  );
  assert.match(kept, /Un compte garde votre trait/);
  assert.match(lost, /ne sont pas enregistrés/);
});
