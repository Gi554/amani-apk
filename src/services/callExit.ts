type ExitState={
  interrupted:boolean;
  pending:boolean;
  hasCall:boolean;
  connected:boolean;
  incoming:boolean;
};

/** Ending even an unanswered appointment on the server can complete the visit. */
export function callExit(state:ExitState){
  if(state.interrupted)return 'local';
  if(state.pending)return 'confirm-local';
  if(!state.hasCall)return state.incoming?'reject':'local';
  if(!state.connected&&!state.incoming)return 'choose';
  return 'confirm-end';
}
