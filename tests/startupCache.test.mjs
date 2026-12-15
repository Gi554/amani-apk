import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanStartupCache} from '../src/services/startupCache.ts';

const reader='amani-reader-12345678-1234-4123-8123-123456789abc';
function folder(name,...children){
  return {name,deleted:false,list(){return children.filter(item=>!item.deleted);},
    delete(){assert.equal(this.list().length,0);this.deleted=true;}};
}
function file(name){return {name,deleted:false,delete(){this.deleted=true;}};}

test('cold start clears interrupted PDF rendering, voice and chat previews, repeatedly',()=>{
  const root=folder('cache',
    folder(reader,file('source.pdf'),file('page-0.jpg'),file('page-23.jpg')),
    folder('amani-voice',file('clip-123456.m4a')),
    folder('amani-chat-preview',file('piece-123456.pdf'),file('piece-123456.webp')));
  cleanStartupCache(()=>root);
  cleanStartupCache(()=>root);
  assert.deepEqual(root.list(),[]);
  assert.equal(root.deleted,false);
});

test('leaves exports, other caches, nested folders and unrelated files untouched',()=>{
  const mixed=folder(reader,file('notes.pdf'),folder('page-0.jpg',file('source.pdf')),file('page-1.jpg'));
  const root=folder('cache',mixed,folder('amani-reader-other',file('source.pdf')),
    folder('amani-chat-preview',file('recu.pdf')),folder('amani-voice',file('music.m4a')),
    folder('exports',file('piece-123.pdf')),file('amani-chat-preview'));
  cleanStartupCache(()=>root);
  assert.equal(root.list().length,6);
  assert.deepEqual(mixed.list().map(entry=>entry.name),['notes.pdf','page-0.jpg']);
  assert.equal(mixed.list()[1].list().length,1);
});

test('storage errors do not prevent startup or cleaning other files',()=>{
  const fail=()=>{throw Error('storage');};
  cleanStartupCache(fail);
  const locked={...file('clip-1.m4a'),delete:fail};
  const voice=folder('amani-voice',locked,file('clip-2.m4a'));
  const root=folder('cache',{...folder(reader),list:fail},voice,folder('amani-chat-preview'));
  cleanStartupCache(()=>root);
  assert.deepEqual(voice.list(),[locked]);
  assert.equal(root.list().length,2);
});
