import test from 'node:test';
import assert from 'node:assert/strict';
import {createConnections} from '../src/services/connections.ts';

const professional={user_id:22,role:'PROFESSIONAL',slug:'demo',current_price:'12000.00',chat_mode:'FREEMIUM'};
const row={id:8,status:'ACCEPTED',professional_id:4,professional_detail:professional,
  is_active:true,created_at:'2026-01-02'};
function next(records){
  return createConnections(async path=>{
    assert.equal(path,'/api/connections/');
    return {status:200,data:records};
  },assert.fail).continuation('22');
}
test('a private professional conversation opens the current listing instead of a flat fee',async()=>{
  for(const status of ['ACCEPTED','SYSTEM_LINKED']){
    assert.deepEqual(await next([{...row,status}]),{kind:'consultation',slug:'demo'});
  }
});
test('a private directory profile or invalid slug never becomes a booking link',async()=>{
  for(const change of [{slug:'../a'},{slug:null},{public_profile_enabled:false}]){
    assert.equal(await next([{...row,professional_detail:{...professional,...change}}]),'directory');
  }
  assert.equal(await next([row,row]),'unknown');
});
test('emergency takes precedence over ordinary links and free spiritual chat never offers payment',async()=>{
  const free={...row,professional_detail:{...professional,role:'VOLUNTEER',chat_mode:'FREE'}};
  assert.equal(await next([free]),'free');
  assert.equal(await next([row,{...row,status:'EMERGENCY'}]),'help');
  assert.equal(await next([{...free,status:'EMERGENCY'}]),'help');
});
