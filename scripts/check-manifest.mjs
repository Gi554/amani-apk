import assert from 'node:assert/strict';
import {globSync} from 'node:fs';
import {createRequire} from 'node:module';
import deployment from '../deployment.cjs';

export function checkManifest(manifest){
  assert.equal(manifest.$.package,deployment.androidPackage,'Unexpected package');
  const app=manifest.application[0].$;
  assert.equal(app['android:allowBackup'],'false','Backups must stay disabled');
  assert.notEqual(app['android:usesCleartextTraffic'],'true','Cleartext traffic enabled');
  assert.notEqual(app['android:debuggable'],'true','Debuggable release');
  const forbidden=new Set(['READ_MEDIA_IMAGES','READ_MEDIA_AUDIO','READ_MEDIA_VIDEO',
    'READ_EXTERNAL_STORAGE','WRITE_EXTERNAL_STORAGE','MANAGE_EXTERNAL_STORAGE','SYSTEM_ALERT_WINDOW']
    .map(key=>'android.permission.'+key));
  for(const [tag,entries] of Object.entries(manifest)){
    if(!tag.startsWith('uses-permission'))continue;
    for(const row of entries){
      const permission=row.$['android:name'];
      assert.ok(!forbidden.has(permission),'Forbidden permission '+permission);
    }
  }
}
if(import.meta.main){
  const {AndroidConfig}=createRequire(import.meta.url)('expo/config-plugins');
  const paths=globSync('android/app/build/intermediates/**/processReleaseMainManifest/**/AndroidManifest.xml');
  assert.ok(paths.length,'Missing release manifest');
  for(const path of paths){
    const {manifest}=await AndroidConfig.Manifest.readAndroidManifestAsync(path);
    checkManifest(manifest);
    if(process.env.EXPECTED_VERSION_CODE){
      assert.equal(manifest.$['android:versionCode'],process.env.EXPECTED_VERSION_CODE);
      assert.equal(manifest.$['android:versionName'],createRequire(import.meta.url)('../package.json').version);
    }
  }
}
