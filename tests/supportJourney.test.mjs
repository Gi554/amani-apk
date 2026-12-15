import test from 'node:test';
import assert from 'node:assert/strict';
import {createApi} from '../src/api/http.ts';
import {createDistress} from '../src/services/distress.ts';
import {supportSession} from '../src/services/supportSession.ts';

const root='/api/patients/distress/';
function reply(id,status='PENDING',code=200){
  return Response.json({alert_id:id,status,escalation_count:0},{status:code});
}
function setup(respond){
  const requests=[],states=[],memory={};
  const api=createApi('https://demo.invalid',async(url,init)=>{
    requests.push([init.method,new URL(url).pathname]);
    return respond(requests.length);
  });
  const session=supportSession(createDistress((path,signal)=>api.get(path,{signal}),api.post),
    state=>states.push(state),memory);
  session.visible(true);
  return {session,requests,memory,phase:()=>states.at(-1).phase};
}

test('a late pending status cannot silently cancel a deliberate countdown',async()=>{
  const check=Promise.withResolvers();
  const {session,phase,requests}=setup(n=>n===1?reply(7,'PENDING',201):check.promise);
  session.begin();
  await session.confirm();
  const reading=session.follow();
  session.again();
  check.resolve(reply(7));
  await reading;
  assert.equal(phase(),'countdown');
  session.cancel();
  assert.equal(phase(),'waiting');
  assert.deepEqual(requests,[['POST',root],['GET',root+'7/']]);
});

test('an acknowledgement before confirmation still avoids a redundant request',async()=>{
  const check=Promise.withResolvers();
  const {session,phase,requests}=setup(n=>n===1?reply(7,'PENDING',201):check.promise);
  session.begin();
  await session.confirm();
  const reading=session.follow();
  session.again();
  check.resolve(reply(7,'ACKNOWLEDGED'));
  await reading;
  await session.confirm();
  assert.equal(phase(),'acknowledged');
  assert.equal(requests.length,2);
});

test('a previous acknowledgement cannot be attributed to a new request in flight',async()=>{
  const check=Promise.withResolvers(),second=Promise.withResolvers();
  const {session,phase,requests,memory}=setup(n=>[reply(7,'PENDING',201),check.promise,second.promise][n-1]);
  session.begin();
  await session.confirm();
  const reading=session.follow();
  session.again();
  const sending=session.confirm();
  check.resolve(reply(7,'ACKNOWLEDGED'));
  await reading;
  const during=phase();
  second.resolve(reply(8,'PENDING',201));
  await sending;
  assert.equal(during,'sending');
  assert.equal(phase(),'waiting');
  assert.equal(memory.current.id,8);
  assert.deepEqual(requests,[['POST',root],['GET',root+'7/'],['POST',root]]);
});

for(const phaseAfterFailure of ['unconfirmed','unavailable']){
  test('cancelling a retry preserves '+phaseAfterFailure+' without automatic replay',async()=>{
    const {session,phase,requests}=setup(()=>{
      if(phaseAfterFailure==='unconfirmed')throw Error('offline');
      return Response.json({error:"Aucun accompagnant n'est disponible",emergency_contacts:[]},{status:503});
    });
    session.begin();
    await session.confirm();
    assert.equal(phase(),phaseAfterFailure);
    session.begin();
    session.visible(false);
    session.visible(true);
    await session.confirm();
    await session.follow();
    assert.equal(phase(),phaseAfterFailure);
    assert.deepEqual(requests,[['POST',root]]);
  });
}
