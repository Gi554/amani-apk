import {callRecovery} from './callRecovery';
import {captureGuard} from './captureGuard';
import {MediaStream,RTCPeerConnection,mediaDevices,type RTCRtpSender} from 'react-native-webrtc';
import {signalQueue} from './signalQueue';
import type {createCalls} from './calls';

export type Calls=ReturnType<typeof createCalls>;
export type Ring=Awaited<ReturnType<Calls['detail']>>;
export type Kind='audio'|'video';
export function createPeer(api:Calls,video:boolean,events:{
  state:(state:string)=>void;remote:(url:string)=>void;failed:()=>void;
},ringing?:()=>number){
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  const stream=new MediaStream();
  const sources:Partial<Record<Kind,MediaStream>>={};
  const senders:Partial<Record<Kind,RTCRtpSender>>={};
  const kinds:Kind[]=video?['audio','video']:['audio'];
  const guard=captureGuard();
  let closed=false;
  const recovery=callRecovery(events.failed,ringing);
  const controller=new AbortController();
  let timer:ReturnType<typeof setTimeout>|undefined;
  function off(kind:Kind){
    const source=sources[kind];
    delete sources[kind];
    source?.getTracks().forEach(track=>{track.enabled=false;track.stop();});
    source?.release();
    void senders[kind]?.replaceTrack(null);
  }
  function silence(){
    guard.invalidate();
    kinds.forEach(off);
  }
  function stop(){
    if(closed)return;
    closed=true;
    recovery.stop();
    controller.abort();
    clearTimeout(timer);
    silence();
    pc.close();
    stream.release();
  }
  async function toggle(kind:Kind){
    if(closed||!kinds.includes(kind))return;
    if(sources[kind]){off(kind);return;}
    try{
      await guard.acquire(kind,()=>mediaDevices.getUserMedia({
        audio:kind==='audio',video:kind==='video'?{facingMode:'user'}:false
      }),async source=>{
        sources[kind]=source;
        const track=source.getTracks()[0];
        if(!track)throw Error('no-track');
        const sender=senders[kind];
        if(sender){
          await sender.replaceTrack(track);
          if(sender.track!==track)throw Error('missing-sender');
        }
      });
    }catch(e){off(kind);throw e;}
  }
  async function start(call:Ring,caller:boolean,remote:number){
    if(closed)return;
    recovery.waitFor(call.status);
    const send=async(kind:'offer'|'answer'|'ice_candidate',value:Record<string,unknown>)=>{
      if(!closed)await api.sendSignal(call.id,kind,value);
    };
    pc.addEventListener('track',e=>{
      if(!closed&&video&&e.track?.kind==='video'&&e.streams[0])events.remote(e.streams[0].toURL());
    });
    pc.addEventListener('connectionstatechange',()=>{
      if(closed)return;
      recovery.state(pc.connectionState);
      events.state(pc.connectionState);
    });
    pc.addEventListener('icecandidate',e=>{
      if(e.candidate)void send('ice_candidate',{...e.candidate.toJSON()}).catch(()=>{if(!closed)events.failed();});
    });
    async function local(type:'offer'|'answer'){
      const desc=type==='offer'?await pc.createOffer():await pc.createAnswer();
      if(closed)return;
      await pc.setLocalDescription(desc);
      await send(type,{type,sdp:desc.sdp});
    }
    if(caller){
      for(const kind of kinds){
        const track=sources[kind]?.getTracks()[0];
        senders[kind]=pc.addTransceiver(track??kind,{direction:'sendrecv',streams:[stream]}).sender;
      }
      await local('offer');
    }
    const apply=signalQueue(remote,caller,{
      candidate:data=>pc.addIceCandidate(data),
      async describe(type,sdp){
        await pc.setRemoteDescription({type,sdp});
        if(type==='offer'){
          for(const kind of kinds){
            const channel=pc.getTransceivers().find(t=>t.receiver.track?.kind===kind);
            if(!channel)continue;
            channel.direction='sendrecv';
            senders[kind]=channel.sender;
            await channel.sender.replaceTrack(sources[kind]?.getTracks()[0]??null);
          }
          await local('answer');
        }
      }
    });
    let failures=0;
    async function poll(){
      if(closed)return;
      try{
        const current=await api.detail(call.id,controller.signal);
        if(closed)return;
        if(!['pending','active'].includes(current.status)){events.state('ended');return;}
        recovery.waitFor(current.status);
        if(current.status==='active')events.state('answered');
        if(current.status==='active'&&pc.connectionState!=='connected'){
          const rows=await api.signals(call.id,controller.signal);
          if(!closed)await apply(rows);
        }
        failures=0;
      }catch{
        if(!closed&&++failures>=4){events.failed();return;}
      }
      if(!closed)timer=setTimeout(poll,pc.connectionState==='connected'?3500:1300);
    }
    void poll();
  }
  return {start,stop,toggle,silence,media:()=>({audio:!!sources.audio,video:sources.video?.toURL()})};
}
