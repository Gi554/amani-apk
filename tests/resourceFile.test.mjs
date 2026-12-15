import test from 'node:test';
import assert from 'node:assert/strict';
import {hostedResource,loadResourceFile} from '../src/services/resourceFile.ts';
const link='https://api-test.amanibj.com/media/sample.mp3';
const signal=new AbortController().signal;
test('keeps third-party links outside and loads hosted sounds without credentials',async()=>{
  for(const url of ['https://example.org/media/a','https://api-test.amanibj.com/api/me/','http://api-test.amanibj.com/media/a']){
    assert.equal(hostedResource(url),false);
    await assert.rejects(loadResourceFile(url,signal,assert.fail),/invalid-url/);
  }
  const audio=await loadResourceFile(link,signal,async(url,options)=>{
    assert.equal(url,link);
    assert.deepEqual(options,{credentials:'omit',redirect:'error',signal});
    return new Response('demo',{headers:{'content-type':'audio/mpeg'}});
  });
  assert.equal(audio.mime,'audio/mpeg');
});
test('rejects oversized and non-audio resources before playback',async()=>{
  for(const headers of [{'content-type':'text/html'},{'content-type':'audio/ogg','content-length':'99999999'}]){
    await assert.rejects(loadResourceFile(link,signal,async()=>new Response('demo',{headers})));
  }
});
