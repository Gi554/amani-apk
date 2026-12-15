type Player = {prepare():boolean; pluck(rate:number):void; stop():void};
// C4, D4, E4, G4, A4, C5, D5 relative to the recorded G4.
const rates = [-7,-5,-3,0,2,5,7].map(step=>2**(step/12));

export function stringSound(player:Player){
  let enabled=false;
  function mute(){
    enabled=false;
    player.stop();
  }
  return {
    mute,
    toggle(){
      if(enabled) mute();
      else enabled=player.prepare();
      return enabled;
    },
    pluck(index:number){
      if(enabled && Number.isInteger(index) && index>=0 && index<rates.length){
        player.pluck(rates[index]!);
      }
    }
  };
}
