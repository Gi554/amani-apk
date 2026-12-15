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
