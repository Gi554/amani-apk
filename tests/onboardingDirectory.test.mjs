import test from 'node:test';
import assert from 'node:assert/strict';
import {createOnboardingDirectory} from '../src/adapters/onboardingDirectory.ts';
const base='https://example.org';
const profile={slug:'one',name:'Demo',specialty:'Test',languages:['Français','Fon'],avatarUrl:'/photo',available:true};
const signal=new AbortController().signal;
test('selects up to three distinct available profiles in API order',async()=>{
  const load=createOnboardingDirectory({list:async(...args)=>{
    assert.deepEqual(args,[signal]);
    return [{...profile,slug:'busy',available:false},profile,profile,...['2','3','4'].map(slug=>({...profile,slug}))];
  }},base);
  const items=await load(signal);
  assert.deepEqual(items.map(x=>x.id),['one','2','3']);
  assert.equal(items[0].languages,'Français · Fon');
  assert.equal(items[0].photoUrl,base+'/photo');
});
test('foreign and malformed images fall back to initials',async()=>{
  for(const avatarUrl of ['https://external.example/a','http://example.org/x','file:///photo','//user@example.org/test',null]){
    const load=createOnboardingDirectory({list:async()=>[{...profile,avatarUrl}]},base);
    assert.equal((await load(signal))[0].photoUrl,null);
  }
});
test('does not fabricate results when the directory is unavailable',async()=>{
  assert.deepEqual(await createOnboardingDirectory({list:async()=>[]},base)(signal),[]);
  const load=createOnboardingDirectory({list:async()=>{throw Error('offline')}},base);
  await assert.rejects(load(signal),/offline/);
});

test('ranks stated topics locally before limiting to three, without disclosing answers',async()=>{
  const load=createOnboardingDirectory({list:async(...args)=>{
    assert.deepEqual(args,[signal]);
    return ['one','two','three','four','five'].map((slug,i)=>({...profile,slug,
      specialty:i===3?'Anxiété et famille':'Écoute',bio:i===4?'Sommeil':'',available:i!==4}));
  }},base);
  const items=await load(signal,{needs:['anxiety','family','sleep'],styles:['listen']});
  assert.deepEqual(items.map(p=>p.id),['four','one','two']);
  assert.ok(items[0].matched);
  assert.equal((await load(signal,{needs:['grief'],styles:[],intensity:'high'}))[0].matched,false);
});
