import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stringSound} from '../src/services/stringSound.ts';

test('starts silent, plays seven ascending pentatonic notes, then stays silent after leaving',()=>{
  const played=[];
  let stops=0;
  const sound=stringSound({prepare:()=>true,pluck:rate=>played.push(rate),stop:()=>stops++});
  sound.pluck(3);
  assert.equal(sound.toggle(),true);
  for(const index of [-1,0,1,2,3,4,5,6,7,0.5])sound.pluck(index);
  assert.equal(sound.toggle(),false);
  sound.pluck(3);
  sound.toggle();
  sound.mute();
  sound.pluck(3);
  assert.equal(stops,2);
  assert.deepEqual(played.map(r=>Math.round(391.9954*r)),[262,294,330,392,440,523,587]);
});

test('a failed preparation leaves sound off',()=>{
  const sound=stringSound({prepare:()=>false,pluck:assert.fail,stop:()=>{}});
  assert.equal(sound.toggle(),false);
  sound.pluck(0);
});

test('the local PCM sample is mono G4, without clipping or abrupt endpoints',()=>{
  const wave=readFileSync(new URL('../modules/amani-strings/android/src/main/res/raw/amani_pluck.wav',import.meta.url));
  assert.equal(wave.toString('ascii',8,16),'WAVEfmt ');
  assert.equal(wave.readUInt16LE(22),1);
  assert.equal(wave.readUInt32LE(24),44100);
  assert.equal(wave.readUInt16LE(34),16);
  assert.equal(wave.readUInt32LE(40),wave.length-44);
  const samples=new Int16Array(wave.buffer,wave.byteOffset+44,(wave.length-44)/2);
  assert.equal(samples[0],0);
  assert.equal(samples.at(-1),0);
  assert.ok(samples.every(s=>Math.abs(s)<32767));
  const cycles=samples.reduce((n,s,i)=>n+Number(s>0&&samples[i-1]<=0),0);
  assert.ok(Math.abs(cycles*44100/samples.length-392)<2);
});
