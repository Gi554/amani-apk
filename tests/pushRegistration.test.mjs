import test from 'node:test';
import assert from 'node:assert/strict';
import {pushRegistration} from '../src/services/pushRegistration.ts';

function setup(enabled=false,granted=true){
  const log=[],states=[];
  let rotate;
  const registry={
    enabled:async()=>enabled,
    link:async token=>log.push(['link',token]),
    unlink:async()=>log.push('unlink')
  };
  const device={
    channels:async()=>log.push('channels'),
    permission:async prompt=>{log.push(['permission',prompt]);return granted;},
    token:async()=>{log.push('token');return 'fake';},
    listen:fn=>{rotate=fn;return ()=>log.push('stop');},
    clear:async()=>log.push('clear')
  };
  const control=pushRegistration(registry,device,s=>states.push(s));
  return {log,states,registry,device,control,rotate:value=>rotate(value)};
}
test('resuming ignores an inactive phone and silently updates an active one',async()=>{
  const {control,device,log,states}=setup();
  await control.restore();await control.recheck();
  assert.deepEqual(log,[]);
  await control.change(true);
  await control.recheck();
  device.token=async()=>'replacement';
  await control.recheck();
  assert.deepEqual(log.filter(v=>Array.isArray(v)),[
    ['permission',true],['link','fake'],['permission',false],['permission',false],['link','replacement']
  ]);
  assert.equal(states.at(-1),'on');
});

test('revoked Android permission detaches the listener and clears notifications once',async()=>{
  const {control,device,log,states,rotate}=setup(true);
  await control.restore();
  device.permission=async prompt=>{assert.equal(prompt,false);return false;};
  await control.recheck();rotate('late');await control.recheck();
  assert.deepEqual(log.slice(-3),['stop','unlink','clear']);
  assert.equal(states.at(-1),'denied');
});

test('return during registration checks permission before processing queued rotations',async()=>{
  const {control,device,log,states,rotate}=setup(true);
  const token=Promise.withResolvers(),start=Promise.withResolvers();
  device.token=()=>{start.resolve();return token.promise;};
  const pending=control.restore();await start.promise;
  device.permission=async()=>false;
  rotate('queued');await control.recheck();token.resolve('first');
  await pending;await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(log.slice(-3),['stop','unlink','clear']);
  assert.equal(states.at(-1),'denied');
  assert.equal(log.some(v=>v[1]==='queued'),false);
});

test('failed revocation cannot silently register again within the session',async()=>{
  const {control,registry,device,states,rotate,log}=setup(true);
  await control.restore();
  registry.unlink=async()=>{throw Error('offline');};
  device.permission=async()=>false;
  await control.recheck();rotate('late');
  device.permission=async()=>true;
  await control.restore();await control.recheck();
  assert.equal(states.at(-1),'unknown');
  assert.equal(log.at(-1),'clear');
  assert.equal(log.filter(v=>v[0]==='link').length,1);
  registry.unlink=async()=>{};
  await control.change(false);
  assert.equal(states.at(-1),'off');
});

test('logout while checking permission does not unlink another account',async()=>{
  const {control,device,log}=setup(true);
  await control.restore();
  const pending=Promise.withResolvers();
  device.permission=()=>pending.promise;
  const result=control.recheck();
  control.dispose();pending.resolve(false);await result;
  assert.equal(log.at(-1),'stop');
  assert.equal(log.includes('unlink'),false);
});

test('no permission prompt or token before opting in',async()=>{
  const {control,log,states}=setup();
  await control.restore();
  assert.deepEqual(log,[]);
  assert.equal(states.at(-1),'off');
  await control.change(true);
  assert.deepEqual(log,['channels',['permission',true],'token',['link','fake']]);
  assert.equal(states.at(-1),'on');
});
test('refusal never requests a token or claims registration',async()=>{
  const {control,log,states}=setup(false,false);
  await control.change(true);
  assert.deepEqual(log,['channels',['permission',true]]);
  assert.equal(states.at(-1),'denied');
});
test('restore is silent and token changes stop after opt out',async()=>{
  const {control,log,states,rotate}=setup(true);
  await control.restore();
  rotate('fake');rotate('new');
  await new Promise(resolve=>setImmediate(resolve));
  await control.change(false);
  rotate('late');
  assert.deepEqual(log,['channels',['permission',false],'token',['link','fake'],['link','new'],'stop','unlink','clear']);
  assert.equal(states.at(-1),'off');
});
test('leaving during registration discards token and late platform callbacks',async()=>{
  const {control,device,log,states,rotate}=setup();
  const pending=Promise.withResolvers(),started=Promise.withResolvers();
  device.token=()=>{started.resolve();return pending.promise;};
  const result=control.change(true);
  await started.promise;
  control.dispose();pending.resolve('late');rotate('late');
  await result;
  assert.deepEqual(log,['channels',['permission',true],'stop']);
  assert.deepEqual(states,['busy']);
});
test('unconfirmed removal clears the device without reporting server success',async()=>{
  const {control,registry,states,log}=setup(true);
  registry.unlink=async()=>{throw Error('offline');};
  await control.restore();
  await control.change(false);
  assert.equal(states.at(-1),'unknown');
  assert.equal(log.at(-1),'clear');
});
