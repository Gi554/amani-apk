import test from 'node:test';
import assert from 'node:assert/strict';
import {createResources} from '../src/services/resources.ts';
import {createNotifications} from '../src/services/notifications.ts';

const page=(results,next=null)=>({status:200,data:{results,next}});
const next='https://example.invalid/other?page=2';
const item={id:1,title:'A',content_type:'ARTICLE',is_published:true,is_active:true};

test('visibility and favorites span pages without following external links',async()=>{
  const replies=new Map([
    ['/api/contents/',page([item],next)],
    ['/api/contents/?page=2',page([{...item,is_active:false},{...item,id:2}])],
    ['/api/favorites/',page([{content:1}],next)],
    ['/api/favorites/?page=2',page([{content:2},{content:{id:2}}])],
  ]);
  const api=createResources(async path=>replies.get(path));
  const ids=(await api.list()).map(row=>row.id);
  assert.deepEqual(ids,[2]);
  assert.deepEqual(await api.favorites(ids),[2]);
});

test('notification overlap preserves first occurrence and order',async()=>{
  const n={id:2,notification_type:'MESSAGE',is_read:true};
  const api=createNotifications(async path=>path==='/api/notifications/'?page([n],next):
    page([{...n,is_read:false},{...n,id:1}]));
  assert.deepEqual((await api.list()).map(n=>[n.id,n.read]),[[2,true],[1,true]]);
});

test('aborted, repeated or failed pages never return partial lists',async()=>{
  const controller=new AbortController();
  let count=0;
  const api=createResources(async()=>{count++;controller.abort();return page([item],next)});
  await assert.rejects(api.list(controller.signal),/cancelled/);
  assert.equal(count,1);
  await assert.rejects(createResources(async()=>page([item],next)).list(),/invalid-list-page/);
  await assert.rejects(createResources(async path=>path.includes('?')?{status:403}:page([item],next)).list(),/list-unavailable/);
});
