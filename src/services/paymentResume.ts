import type {Stage} from './paymentAttempt';

// One return from the operator may produce several Android lifecycle events.
// Consume it only once, after unlock and after any request already in flight.
export function paymentResume(){
  let away=false;
  return {
    away(){away=true;},
    ready(stage:Stage|'checking',working:boolean){
      if(!away||working||stage==='checking')return false;
      away=false;
      return stage==='pending'||stage==='unknown';
    }
  };
}
