import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import configure from '../app.config.js';
import deployment from '../deployment.cjs';
import {previewMobileMoney} from '../src/services/mobileMoney.ts';
import {hostedResource} from '../src/services/resourceFile.ts';

const {expo:config}=JSON.parse(readFileSync(new URL('../app.json',import.meta.url),'utf8'));

test('preview uses its own Android identity, test storage and sandbox gate',()=>{
  const {apiOrigin,androidPackage}=deployment;
  assert.equal(deployment.storage,'test');
  assert.equal(androidPackage,config.android.package);
  assert.ok(hostedResource(apiOrigin+'/media/demo'));
  assert.ok(previewMobileMoney(apiOrigin,androidPackage,assert.fail,'sandbox'));
  assert.equal(previewMobileMoney(apiOrigin,androidPackage,assert.fail,'live'),undefined);
  assert.equal(previewMobileMoney('https://example.invalid',androidPackage,assert.fail,'sandbox'),undefined);
  assert.equal(previewMobileMoney(apiOrigin,'com.gi554.amani.pro.preview',assert.fail,'sandbox'),undefined);
});

test('Expo refuses environment mismatch and backup before any optional plugins',t=>{
  const before=process.env.AMANI_PATIENT_ENV;
  t.after(()=>{
    if(before===undefined)delete process.env.AMANI_PATIENT_ENV;
    else process.env.AMANI_PATIENT_ENV=before;
  });
  process.env.AMANI_PATIENT_ENV='preview';
  for(const patch of [{package:'com.gi554.amani.pro.preview'},{allowBackup:true}]){
    assert.throws(()=>configure({config:{...config,android:{...config.android,...patch}}}),/paquet Android/);
  }
  for(const mode of ['production','prod','']){
    process.env.AMANI_PATIENT_ENV=mode;
    assert.throws(()=>configure({config}),/indisponible/);
  }
});
