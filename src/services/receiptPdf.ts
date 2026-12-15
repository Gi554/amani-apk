import {PDF,rgb} from '@libpdf/core';
import type {ReceiptContent} from '../screens/account';

export async function receiptPdf(receipt:ReceiptContent,fontBytes:Uint8Array){
  const pdf=PDF.create();
  const font=pdf.embedFont(fontBytes);
  const page=pdf.addPage({size:'a4'});
  const violet=rgb(0.33,0.19,0.54),ink=rgb(0.14,0.08,0.21);
  let y=752;
  function line(text:string,size:number,accent=false){
    if(!text.trim()||/[\r\n\u0000-\u001f]/.test(text))throw Error('invalid-line');
    let part='';
    function draw(){
      if(y<55)throw Error('receipt-too-long');
      page.drawText(part,{font,size,x:54,y,color:accent?violet:ink});
      y-=size+7;
      part='';
    }
    for(const c of text){
      if(font.widthOfTextAtSize(part+c,size)>480)draw();
      part+=c;
    }
    draw();
  }
  line(receipt.title,21,true);
  y-=12;
  line(receipt.amount,30);
  y-=24;
  const lines=receipt.discreet?receipt.lines.filter(row=>['État','Date','Objet','Référence'].includes(row.label)):receipt.lines;
  for(const row of lines){
    line(row.label,11,true);
    line(receipt.discreet&&row.label==='Objet'?'Service numérique':row.value,15);
    y-=15;
  }
  return pdf.save();
}
