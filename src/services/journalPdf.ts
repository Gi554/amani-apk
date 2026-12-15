import {PDF,rgb} from '@libpdf/core';
import type {RecordLine} from './journalSelection';
export async function journalPdf(entries:RecordLine[],password:string,fontBytes:Uint8Array){
  if(password.trim().length<10||new TextEncoder().encode(password).length>120)throw Error('invalid-password');
  if(!entries.length)throw Error('empty-journal');
  const pdf=PDF.create();
  const font=pdf.embedFont(fontBytes);
  const ink=rgb(0.14,0.08,0.21),violet=rgb(0.33,0.19,0.54);
  let count=0,y=0;
  function newPage(){
    const p=pdf.addPage({size:'a4'});
    p.drawText('Mon carnet',{font,size:23,x:46,y:770,color:violet});
    p.drawText('Document personnel     /     '+(++count),{font,size:10,x:46,y:32,color:violet});
    y=724;
    return p;
  }
  let page=newPage();
  function text(value:string,size:number,accent=false){
    const lineHeight=size+7;
    function write(s:string){
      if(y<62)page=newPage();
      if(s)page.drawText(s,{font,size,x:46,y,color:accent?violet:ink});
      y-=lineHeight;
    }
    for(const paragraph of value.replace(/\r\n?/g,'\n').split('\n')){
      let line='';
      for(const word of paragraph.split(/\s+/)){
        const next=line?line+' '+word:word;
        if(font.widthOfTextAtSize(next,size)<=496){line=next;continue;}
        if(line)write(line);
        line='';
        for(const char of word){
          if(font.widthOfTextAtSize(line+char,size)>496){write(line);line='';}
          line+=char;
        }
      }
      write(line);
    }
  }
  for(const entry of entries){
    if(y<140)page=newPage();
    text(entry.date.split('-').reverse().join(' / '),10,true);
    text(entry.heading,15,true);
    text(entry.body,12);
    y-=18;
  }
  const owner=Array.from(globalThis.crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
  pdf.setProtection({userPassword:password,ownerPassword:owner,algorithm:'AES-256'});
  const bytes=await pdf.save();
  if(!new TextDecoder().decode(bytes).includes('/Encrypt'))throw Error('missing-encryption');
  return bytes;
}
