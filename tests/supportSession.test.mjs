import test from 'node:test';
import assert from 'node:assert/strict';
import {createDistress} from '../src/services/distress.ts';
import {rememberedSupport,supportSession} from '../src/services/supportSession.ts';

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
test('closing the help page keeps track of the alert until someone answers',async()=>{
  const memory={};
  let posts=0,answered=false;
  const api=createDistress(async()=>({status:200,data:{alert_id:8,status:answered?'ACKNOWLEDGED':'PENDING'}}),
    async()=>{posts++;return pending;});
  const open=()=>{
    const states=[];
    const session=supportSession(api,s=>states.push(s),memory);
    session.visible(true);
    return {session,states};
  };
  const first=open();
  first.session.begin();await first.session.confirm();
  const sentAt=first.states.at(-1).sentAt;
  first.session.dispose();
  assert.equal(memory.current.state.phase,'waiting');
  const second=open();
  await second.session.follow();
  assert.equal(second.states.at(-1).sentAt,sentAt);
  answered=true;
  await second.session.follow();
  assert.equal(second.states.at(-1).phase,'acknowledged');
  assert.equal(posts,1);
  assert.equal(memory.current,undefined);
  assert.equal(rememberedSupport({current:{id:8,state:{phase:'waiting',sentAt:0}}},86_400_000),undefined);
});
test('a second alert is deliberate, and cancelling it returns to the first one',async()=>{
  let posts=0;
  const {session,states}=setup(async()=>{posts++;return {...pending,data:{...pending.data,alert_id:7+posts}};});
  session.begin();await session.confirm();
  session.again();
  assert.equal(states.at(-1).phase,'countdown');
  session.cancel();
  assert.equal(states.at(-1).phase,'waiting');
  assert.equal(posts,1);
  session.again();await session.confirm();
  assert.equal(states.at(-1).phase,'waiting');
  assert.equal(posts,2);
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
test('a failed second alert keeps following the first one',async()=>{
  for(const [second,phase] of [
    [async()=>{throw Error('offline');},'unconfirmed'],
    [async()=>({status:503,data:{error:"Aucun accompagnant n'est disponible",emergency_contacts:[]}}),'unavailable']
  ]){
    const memory={},states=[],paths=[];
    let posts=0,answered=false;
    const api=createDistress(async path=>{
      paths.push(path);
      return {status:200,data:{alert_id:8,status:answered?'ACKNOWLEDGED':'PENDING'}};
    },async()=>++posts===1?pending:second());
    const session=supportSession(api,s=>states.push(s),memory);
    session.visible(true);
    session.begin();await session.confirm();
    session.again();await session.confirm();
    assert.deepEqual(states.at(-1),{phase,earlier:true});
    await session.follow();
    // Still pending: the failure of the second request stays on screen.
    assert.deepEqual(states.at(-1),{phase,earlier:true});
    session.begin();session.cancel();
    assert.deepEqual(states.at(-1),{phase,earlier:true});
    answered=true;
    await session.follow();
    assert.equal(states.at(-1).phase,'acknowledged');
    assert.equal(memory.current,undefined);
    assert.equal(posts,2);
    assert.deepEqual(new Set(paths),new Set(['/api/patients/distress/8/']));
  }
});
test('a failed first alert has nothing to follow',async()=>{
  const {session,states}=setup(async()=>{throw Error('offline');});
  session.begin();await session.confirm();await session.follow();
  assert.deepEqual(states.at(-1),{phase:'unconfirmed'});
});
