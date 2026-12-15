import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const config=JSON.parse(readFileSync(new URL('../app.json',import.meta.url),'utf8')).expo.android;

test('Android excludes overlay and broad storage access from the merged app',()=>{
  for(const name of ['SYSTEM_ALERT_WINDOW','READ_EXTERNAL_STORAGE','WRITE_EXTERNAL_STORAGE']){
    const permission='android.permission.'+name;
    assert.ok(config.blockedPermissions.includes(permission));
    assert.ok(!config.permissions.includes(permission));
  }
  assert.equal(config.allowBackup,false);
});
