import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionVault } from '../src/services/sessionVault.ts';
const values = new Map();
const store = {
  getItemAsync: async k => values.get(k) ?? null,
  setItemAsync: async (k,v) => { values.set(k,v); },
  deleteItemAsync: async k => { values.delete(k); },
};
const vault = createSessionVault(store,'test');
test('separates environments, strips unrelated fields and clears',async()=>{
  const tokens = {access:'a',refresh:'r'};
  await vault.write({...tokens, password:'never'});
  assert.deepEqual(JSON.parse([...values.values()][0]),tokens);
  assert.deepEqual(await vault.read(),tokens);
  assert.equal(await createSessionVault(store,'production').read(),null);
  await vault.clear();
  assert.equal(await vault.read(),null);
});
test('discards damaged records and refuses partial writes',async()=>{
  await vault.write({access:'a',refresh:'r'});
  values.set([...values.keys()][0],'{');
  assert.equal(await vault.read(),null);
  assert.equal(values.size,0);
  await assert.rejects(vault.write({access:'a'}),/invalid-session/);
});
test('propagates device storage errors',async()=>{
  const blocked = createSessionVault({...store,setItemAsync:async()=>{throw Error('locked')}},'test');
  await assert.rejects(blocked.write({access:'a',refresh:'b'}),/locked/);
});

test('failed deletion overwrites credentials so a restart cannot restore them',async()=>{
  const locked={...store,deleteItemAsync:async()=>{throw Error('locked')}};
  const session=createSessionVault(locked,'test');
  await session.write({access:'old',refresh:'r'});
  await session.clear();
  assert.equal(await createSessionVault(locked,'test').read(),null);
  assert.deepEqual([...values.values()],['null']);
  values.clear();
});
