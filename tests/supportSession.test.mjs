import test from 'node:test';
import assert from 'node:assert/strict';
import {createDistress} from '../src/services/distress.ts';
import {supportSession} from '../src/services/supportSession.ts';

const pending={status:201,data:{alert_id:8,status:'PENDING',escalation_count:0}};
function setup(post,get=assert.fail){
  const states=[];
  const session=supportSession(createDistress(get,post),s=>states.push(s));
  session.visible(true);
  return {states,session};
}
test('background and cancel invalidate a countdown, including delayed callbacks',async()=>{
  let count=0;
  const {session,states}=setup(async()=>{count++;return pending;});
  session.begin();session.cancel();await session.confirm();
  session.begin();session.visible(false);session.visible(true);await session.confirm();
  assert.equal(count,0);
  assert.equal(states.at(-1).phase,'home');
});
test('one confirmed request, no replay on failed checks, then acknowledgement of that alert',async()=>{
  let posts=0,checks=0;
  const {session,states}=setup(async()=>{posts++;return pending;},async path=>{
    assert.equal(path,'/api/patients/distress/8/');
    if(++checks===1)throw Error('offline');
    return {status:200,data:{alert_id:8,status:'ACKNOWLEDGED',professional:{display_name:'Demo'}}};
  });
  session.begin();
  await Promise.all([session.confirm(),session.confirm()]);
  await session.follow();
  assert.equal(states.at(-1).phase,'waiting');
  session.begin();await session.confirm();await session.follow();await session.follow();
  assert.equal(states.at(-1).phase,'acknowledged');
  assert.equal(posts,1);assert.equal(checks,2);
});
test('a generic 503 or ambiguous timeout cannot claim that nobody is available',async()=>{
  for(const data of [null,{error:'unavailable'},{emergency_contacts:[]}]){
    const {session,states}=setup(async()=>({status:503,data}));
    session.begin();await session.confirm();
    assert.equal(states.at(-1).phase,'unconfirmed');
  }
});
test('dismissal ignores late status changes and never exposes an email',async()=>{
  const check=Promise.withResolvers();
  const {session,states}=setup(async()=>({...pending,data:{...pending.data,professional:{display_name:'demo@example.org'}}}),()=>check.promise);
  session.begin();await session.confirm();
  assert.equal(states.at(-1).name,null);
  const request=session.follow();
  session.dispose();
  check.resolve({status:200,data:{alert_id:8,status:'ACKNOWLEDGED'}});
  await request;
  assert.equal(states.at(-1).phase,'waiting');
});
