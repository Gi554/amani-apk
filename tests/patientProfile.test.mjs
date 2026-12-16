import test from 'node:test';
import assert from 'node:assert/strict';
import { createPatientProfile } from '../src/services/patientProfile.ts';
const read = request => request('access');
test('pseudonym mode never falls back to the legal name or photo',async()=>{
  const profile=createPatientProfile(async(path,options)=>{
    assert.equal(path,'/api/patients/me/');assert.equal(options.token,'access');
    return {status:200,data:{id:1,use_pseudonym:true,full_name:'Private',avatar_url:'hidden',avatar_preset_id:'amani_sun_violet_none',email:'private'}};
  },read);
  assert.deepEqual(await profile(),{id:'1',displayName:'Patient',usesPseudonym:true,avatarUrl:null,
    avatarId:'amani_sun_violet_none',onboardingComplete:false});
});
test('maps display name and onboarding status',async()=>{
  const load=createPatientProfile(async()=>({status:200,data:{id:2,use_pseudonym:false,
    display_name:'Demo',onboarding_completed_at:'2026-01-01'}}),read);
  const p=await load();assert.equal(p.displayName,'Demo');assert.equal(p.onboardingComplete,true);
});
test('does not display incomplete profiles',async()=>{
  await assert.rejects(createPatientProfile(async()=>({status:200,data:{id:1}}),read)(),/unexpected-profile/);
  await assert.rejects(createPatientProfile(async()=>({status:401}),read)(),/session-ended/);
});
test('distinguishes the messaging account from the patient record',async()=>{
  const load=createPatientProfile(async()=>({status:200,data:{id:7,user_id:19,use_pseudonym:true}}),read);
  assert.equal((await load()).userId,'19');
});
