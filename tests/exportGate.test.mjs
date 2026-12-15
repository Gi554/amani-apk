import test from 'node:test';
import assert from 'node:assert/strict';
import {createExportGate} from '../src/services/exportGate.ts';

const tick=()=>new Promise(resolve=>setImmediate(resolve));
function setup(){
  let foreground=true;
  const gate=createExportGate(()=>foreground);
  const c=new AbortController(),log=[];
  const dest={
    async choose(){log.push('choose');gate.allow(false);return 'folder';},
    async create(){log.push('create');return 'uri';},
    async write(){log.push('write');}
  };
  return {gate,c,log,dest,hide:()=>{foreground=false;}};
}

test('picker cannot open in the background or behind the lock',async()=>{
  const {gate,c,log,dest,hide}=setup();
  assert.equal(await gate.save(dest,c.signal),false);
  gate.allow(true);hide();
  assert.equal(await gate.save(dest,c.signal),false);
  assert.deepEqual(log,[]);
});

test('an export waits for unlock both after the picker and before writing',async()=>{
  const {gate,c,log,dest}=setup();
  gate.allow(true);
  dest.create=async()=>{log.push('create');gate.allow(false);return 'uri';};
  const job=gate.save(dest,c.signal);
  await tick();assert.deepEqual(log,['choose']);
  gate.allow(true);await tick();assert.deepEqual(log,['choose','create']);
  gate.allow(true);
  assert.equal(await job,true);
  assert.deepEqual(log,['choose','create','write']);
});

test('closing the screen discards the selected folder and a later unlock cannot write',async()=>{
  const {gate,c,log,dest}=setup();
  gate.allow(true);
  const job=gate.save(dest,c.signal);
  await tick();c.abort();gate.allow(true);
  assert.equal(await job,false);
  assert.deepEqual(log,['choose']);
});

test('a stale export expires and cancelling the chooser creates no file',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {gate,c,log,dest}=setup();
  gate.allow(true);
  const job=gate.save(dest,c.signal);
  await tick();t.mock.timers.tick(90000);
  assert.equal(await job,false);
  gate.allow(true);
  assert.equal(await gate.save({...dest,choose:async()=>null},c.signal),false);
  assert.deepEqual(log,['choose']);
});
