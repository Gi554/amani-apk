import test from 'node:test';
import assert from 'node:assert/strict';
import {createResources} from '../src/services/resources.ts';

const published={id:10,title:'Test',description:'Texte',content_type:'DOCUMENT',file:'/media/contents/files/demo.pdf',
  is_active:true,is_published:true};
test('already displayed resources must still be public and unchanged before use',async()=>{
  for(const change of [{is_active:false},{is_published:false},{id:11},{file:'/media/new.pdf'},
    {url:'https://example.invalid/'},{description:'Texte corrigé'},{content_type:'VIDEO'},{title:'Correction'}]){
    let row=published;
    const api=createResources(async()=>({status:200,data:row}));
    const item=await api.detail(10);
    const signal=new AbortController().signal;
    await api.confirm(item,signal);
    row={...published,...change};
    await assert.rejects(api.confirm(item,signal));
  }
});
test('a late authorization cannot reopen a document after leaving',async()=>{
  const ctrl=new AbortController();
  let finish;
  const api=createResources(async(_path,signal)=>{
    if(signal)await new Promise(resolve=>finish=resolve);
    return {status:200,data:published};
  });
  const item=await api.detail(10);
  const check=api.confirm(item,ctrl.signal);
  ctrl.abort();finish();
  await assert.rejects(check);
});
test('offline or denied checks do not authorize stale resources',async()=>{
  for(const status of [401,403,404,500]){
    let reply={status:200,data:published};
    const api=createResources(async()=>reply);
    const item=await api.detail(10);
    reply={status,data:published};
    await assert.rejects(api.confirm(item,new AbortController().signal));
  }
});
