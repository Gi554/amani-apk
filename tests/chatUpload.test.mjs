import assert from 'node:assert/strict';
import test from 'node:test';
import {createApi} from '../src/api/http.ts';
import {createMessaging,describeAttachment,attachmentSummary} from '../src/services/messaging.ts';

const id='00000000-0000-0000-0000-000000000001';
const file={uri:'content://provider/private.pdf',type:'application/pdf',size:100};
const receipt={id:'00000000-0000-0000-0000-000000000002',conversation:id,
  type:'FILE',created_at:'2026-12-15',file:'/api/media/demo/piece.pdf'};

test('multipart uses the authenticated message route, a neutral name and no text',async()=>{
  const api=createApi('https://example.org',async(url,init)=>{
    assert.equal(url,'https://example.org/api/messaging/messages/');
    assert.equal(init.headers.Authorization,'Bearer demo');
    assert.equal(init.headers['Content-Type'],undefined);
    assert.equal(init.body.get('conversation'),id);
    assert.equal(init.body.get('type'),'FILE');
    assert.equal(init.body.has('content'),false);
    return Response.json(receipt,{status:201});
  });
  const chat=createMessaging(null,(path,body)=>api.post(path,body,{token:'demo'}));
  const saved=await chat.send(id,file);
  assert.equal(saved.id,receipt.id);
  assert.equal(describeAttachment(file).part.name,'piece.pdf');
});

test('accepts picker content only, applying a limit per media category',()=>{
  for(const [type,kind,limit] of [['image/jpeg','IMAGE',5],['audio/mp4','AUDIO',10],
    ['video/mp4','VIDEO',25],['application/pdf','FILE',10]]){
    const value={...file,type,size:limit*1024**2};
    assert.equal(describeAttachment(value).kind,kind);
    assert.throws(()=>describeAttachment({...value,size:value.size+1}),/too-large/);
  }
  for(const change of [{uri:'https://example.org/a'},{uri:'file:///data/private'},{type:'text/html'},
    {type:'image/svg+xml'},{size:0},{size:NaN},{size:-1}]){
    assert.throws(()=>describeAttachment({...file,...change}));
  }
});

test('does not retry, bypass the text send lock or accept an incomplete receipt',async()=>{
  let calls=0;
  const chat=createMessaging(null,async()=>{calls++;return {status:403,data:{code:'CHAT_LIMIT_REACHED'}}});
  const first=chat.send(id,file);
  await Promise.all([assert.rejects(first,/chat-limit-reached/),assert.rejects(chat.send(id,'demo'),/send-in-progress/)]);
  assert.equal(calls,1);
  for(const change of [{file:null},{type:'TEXT'},{conversation:receipt.id}]){
    const service=createMessaging(null,async()=>({status:201,data:{...receipt,...change}}));
    await assert.rejects(service.send(id,file),/unconfirmed-file|invalid-message/);
  }
});

test('React Native receives only the selected URI, allowed MIME and neutral filename',async t=>{
  const append=t.mock.method(FormData.prototype,'append',()=>{});
  const service=createMessaging(null,async()=>({status:201,data:receipt}));
  await service.send(id,{...file,name:'private.pdf',note:'secret'});
  assert.deepEqual(append.mock.calls.map(call=>call.arguments),[
    ['conversation',id],['type','FILE'],['file',{uri:file.uri,type:file.type,name:'piece.pdf'}]
  ]);
});

test('only selected local images expose a preview URI and the displayed name stays local',()=>{
  const image={...file,type:'image/png'};
  const shown=attachmentSummary(image,'photo.png','1');
  assert.equal(shown.previewUri,image.uri);
  assert.equal(shown.name,'photo.png');
  assert.equal(describeAttachment(image).part.name,'piece.png');
  assert.equal(attachmentSummary(file,'doc.pdf','2').previewUri,null);
  assert.throws(()=>attachmentSummary({...image,uri:'https://example.org/a.png'},'image','3'));
});
