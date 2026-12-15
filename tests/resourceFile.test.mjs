import test from 'node:test';
import assert from 'node:assert/strict';
import {hostedResource,loadResourceFile,loadDocument} from '../src/services/resourceFile.ts';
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

test('documents accept UTF-8 text and PDF signatures only, with separate size limits',async()=>{
  const read=(mime,body,length)=>loadDocument(link,signal,async()=>new Response(body,{headers:{
    'content-type':mime,'content-length':String(length??body.length)
  }}));
  assert.equal((await read('text/plain; charset=utf-8','ɖ ɛ ɔ')).text,'ɖ ɛ ɔ');
  assert.equal((await read('application/pdf','%PDF-1.7')).kind,'pdf');
  await assert.rejects(read('text/html','demo'),/unsupported/);
  await assert.rejects(read('application/pdf','demo'),/invalid-pdf/);
  await assert.rejects(read('application/pdf','%PDF-1.7',13*1024*1024),/too-large/);
  await assert.rejects(read('text/plain','demo',1024*1024+1),/too-large/);
});
