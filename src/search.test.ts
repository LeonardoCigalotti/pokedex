import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, suggest } from './search.ts';

const names = ['bulbasaur', 'charmander', 'charmeleon', 'pikachu', 'raichu', 'mr-mime', 'farfetchd', 'nidoran-f'].map(
  (name, i) => ({ id: i + 1, name }),
);
const top = (q: string) => suggest(q, names)[0]?.name;

test('normalize deixa igual os nomes da api', () => {
  assert.equal(normalize('  Mr. Mime '), 'mr-mime');
  assert.equal(normalize("Farfetch'd"), 'farfetchd');
  assert.equal(normalize('Nidoran♀'), 'nidoran-f');
  assert.equal(normalize('Pikachú'), 'pikachu');
});

test('nome igual e comeco do nome aparecem primeiro', () => {
  assert.equal(top('pikachu'), 'pikachu');
  assert.equal(top('bulba'), 'bulbasaur');
  assert.deepEqual(suggest('charm', names).map((n) => n.name), ['charmander', 'charmeleon']);
});

test('corrige erro de digitacao', () => {
  assert.equal(top('pikachuu'), 'pikachu');
  assert.equal(top('charmader'), 'charmander');
  assert.equal(top('bulbasur'), 'bulbasaur');
  assert.equal(top('raichoo'), 'raichu');
});

test('texto sem sentido nao retorna nada', () => {
  assert.deepEqual(suggest('xyzxyz', names), []);
  assert.deepEqual(suggest('   ', names), []);
});
