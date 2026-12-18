import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkManifest} from '../scripts/check-manifest.mjs';

const android=JSON.parse(readFileSync(new URL('../app.json',import.meta.url))).expo.android;
const entry=name=>({$:{'android:name':name}});
const manifest={$:{package:android.package},application:[{$:{'android:allowBackup':String(android.allowBackup)}}],
  'uses-permission':android.permissions.map(entry)};

test('Patient blocks gallery access and rejects media permissions from library manifests',()=>{
  assert.ok(android.blockedPermissions.includes('android.permission.READ_MEDIA_IMAGES'));
  checkManifest(manifest);
  for(const permission of ['READ_MEDIA_IMAGES','READ_EXTERNAL_STORAGE','MANAGE_EXTERNAL_STORAGE','SYSTEM_ALERT_WINDOW']){
    assert.throws(()=>checkManifest({...manifest,'uses-permission-sdk-23':[entry('android.permission.'+permission)]}),/Forbidden/);
  }
});
test('release check rejects another app, backup, cleartext and debugging',()=>{
  assert.throws(()=>checkManifest({...manifest,$:{package:'org.example.wrong'}}),/package/);
  for(const name of ['allowBackup','debuggable','usesCleartextTraffic']){
    assert.throws(()=>checkManifest({...manifest,application:[{$:{'android:allowBackup':'false',['android:'+name]:'true'}}]}));
  }
});
