import test from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from '../src/api/http.ts';
const origin = 'https://example.org';
test('rejects invalid destinations before sending', async () => {
  assert.throws(() => createApi('http://example.org'));
  let hits = 0;
  const api = createApi(origin, () => hits++);
  for (const path of ['https://example.org/api/', '//example.net/api/', '/api/../other']) {
    await assert.rejects(api.get(path), /relative API/);
  }
  assert.equal(hits, 0);
});
test('JSON and per-request authorization, no implicit replay', async () => {
  const calls = [];
  const api = createApi(origin, async (url, init) => {
    calls.push([url, init]);
    return new Response('{"ok":false}', {status: 429});
  });
  assert.deepEqual(await api.post('/api/example/', {a:1}, {token:'demo'}), {status:429,data:{ok:false}});
  await api.get('/api/example/');
  assert.equal(calls.length, 2);
  assert.equal(calls[0][0], origin + '/api/example/');
  assert.equal(calls[0][1].headers.Authorization, 'Bearer demo');
  assert.equal(calls[0][1].body, '{"a":1}');
  assert.equal(calls[1][1].headers.Authorization, undefined);
});
test('empty body, malformed response and gateway errors', async () => {
  const api = createApi(origin, async (_,init) => init.method === 'DELETE'
    ? new Response(null,{status:204}) : new Response('not JSON',{status:init.method === 'GET'?200:502}));
  assert.equal((await api.delete('/api/x/')).data,null);
  await assert.rejects(api.get('/api/x/'),{kind:'invalid-response'});
  assert.equal((await api.patch('/api/x/',{})).status,502);
});
test('timeouts, cancellation and offline errors remain distinct', async () => {
  const api = createApi(origin, (_, {signal}) => new Promise((_,reject) =>
    signal.addEventListener('abort', () => reject(new Error()))), 10);
  await assert.rejects(api.get('/api/x/'),{kind:'timeout'});
  const c = new AbortController();
  const req = api.get('/api/x/',{signal:c.signal});
  c.abort();
  await assert.rejects(req,{kind:'cancelled'});
  await assert.rejects(api.get('/api/x/',{signal:c.signal}),{kind:'cancelled'});
  await assert.rejects(createApi(origin,async()=>{throw new Error('private')}).get('/api/x/'),{kind:'offline',message:'offline'});
});
