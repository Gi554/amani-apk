import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {receiptPdf} from '../src/services/receiptPdf.ts';
const font=readFileSync(new URL('../src/assets/fonts/Andika-Regular.ttf',import.meta.url));
const sample={title:'Reçu de paiement',amount:'5 000 FCFA',discreet:true,
  lines:[{label:'État',value:'Payé'},{label:'Date',value:'15 décembre 2026'},
    {label:'Objet',value:'Séance'},{label:'Avec',value:'Exemple'},
    {label:'Référence',value:'DEMO-1234'}]};

test('generates both receipt views as PDF from the local font',async()=>{
  for(const discreet of [true,false]){
    const bytes=await receiptPdf({...sample,discreet},font);
    assert.equal(Buffer.from(bytes).subarray(0,5).toString(),'%PDF-');
  }
});
test('rejects malformed payment lines instead of adding hidden text',async()=>{
  await assert.rejects(receiptPdf({...sample,amount:'500\nExtra'},font),/invalid-line/);
});
