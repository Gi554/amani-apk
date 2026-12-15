import test from 'node:test';
import assert from 'node:assert/strict';
import { createAvailability } from '../src/services/availability.ts';
const slot={id:7,professional:4,status:'AVAILABLE',starts_at:'2099-06-06T15:00:00Z',ends_at:'2099-06-06T15:30:00Z'};
test('maps a slug to bookable IDs and drops other fields',async()=>{
  const list=createAvailability(async path=>{
    assert.equal(path,'/api/availability-slots/?professional=demo&status=AVAILABLE');
    return {status:200,data:[{...slot,notes:'private'}]};
  });
  assert.deepEqual(await list('demo'),[{id:7,professional:4,start:slot.starts_at,end:slot.ends_at}]);
});
test('filters unavailable, expired and invalid dates',async()=>{
  const list=createAvailability(async()=>({status:200,data:{results:[
    {...slot,status:'BOOKED'},{...slot,starts_at:'2001-01-01'}, {...slot,ends_at:'invalid'}
  ]}}));
  assert.deepEqual(await list('demo'),[]);
});
test('rejects bad paths and unexpected responses',async()=>{
  const list=createAvailability(async()=>({status:503}));
  await assert.rejects(list('../'),/invalid-professional/);
  await assert.rejects(list('demo'),/slots-unavailable/);
});
