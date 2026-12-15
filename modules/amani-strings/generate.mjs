// Original mono G4. Run with Node to regenerate the bundled PCM sample.
import {writeFileSync} from 'node:fs';
const rate=44100;
const frames=Math.round(1.25*rate);
const wave=Buffer.alloc(44+2*frames);
wave.write('RIFF');
wave.writeUInt32LE(wave.length-8,4);
wave.write('WAVEfmt ',8);
wave.writeUInt32LE(16,16);
wave.writeUInt16LE(1,20);
wave.writeUInt16LE(1,22);
wave.writeUInt32LE(rate,24);
wave.writeUInt32LE(rate*2,28);
wave.writeUInt16LE(2,32);
wave.writeUInt16LE(16,34);
wave.write('data',36);
wave.writeUInt32LE(frames*2,40);
for(let i=0;i<frames;i++){
  const t=i/rate;
  const phase=2*Math.PI*391.9954*t;
  const envelope=(1-Math.exp(-t*350))*Math.exp(-4*t)*Math.min(1,(frames-1-i)/1400);
  const tone=Math.sin(phase)+0.31*Math.exp(-5*t)*Math.sin(2.001*phase)
    +0.17*Math.exp(-9*t)*Math.sin(3.003*phase)+0.08*Math.exp(-16*t)*Math.sin(4.01*phase);
  wave.writeInt16LE(Math.round(18500*envelope*tone),44+i*2);
}
writeFileSync(new URL('./android/src/main/res/raw/amani_pluck.wav',import.meta.url),wave);
