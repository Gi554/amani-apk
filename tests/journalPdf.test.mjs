import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createJournalExport} from '../src/services/journalSelection.ts';
import {journalPdf} from '../src/services/journalPdf.ts';
const voice={id:5,local_date:'2026-05-31',mood_score:2,energy_level:3,anxiety_level:4,sleep_quality:5,note:'private'};
test('requests only selected categories, bounds by date and drops private notes',async()=>{
  const paths=[];
  const load=createJournalExport(async path=>{
    paths.push(path);
    return {status:200,data:[voice,{...voice,id:7,local_date:'2026-05-01'}]};
  });
  const rows=await load({range:'30',voices:true,pages:false},undefined,new Date(2026,4,31));
  assert.deepEqual(paths,['/api/patients/me/emotional-entries/?from=2026-05-02&to=2026-05-31']);
  assert.equal(rows.length,1);
  assert.ok(!JSON.stringify(rows).includes('private'));
});
test('reads paginated writing only when selected, including month boundaries',async()=>{
  let n=0;
  const collect=createJournalExport(async path=>{
    assert.ok(path.includes('journal-notes/?from=2026-02-28&to=2026-05-31'));
    return {status:200,data:{results:[{id:++n,local_date:'2026-03-01',content:'demo'}],next:n===1?'next':null}};
  });
  assert.equal((await collect({range:'3m',voices:false,pages:true},undefined,new Date(2026,4,31))).length,2);
});
test('writes an encrypted PDF with no readable journal text',async()=>{
  const font=readFileSync(new URL('../src/assets/fonts/Andika-Regular.ttf',import.meta.url));
  const rows=[{date:'2026-05-31',heading:'Souvenir',body:'Exemple confidentiel ɖ ɛ ɔ'}];
  await assert.rejects(journalPdf(rows,'short',font),/password/);
  const bytes=Buffer.from(await journalPdf(rows,'demo-test-only',font));
  assert.ok(bytes.includes('/Encrypt'));
  assert.ok(bytes.includes('/AESV3'));
  assert.ok(!bytes.includes('Exemple confidentiel'));
});
