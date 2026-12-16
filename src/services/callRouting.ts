type Page={kind:string};

/** Pages a call may cover without losing anything typed, sent or paid. */
const interruptible=['help','grounding','calm','agenda','appointment','home','profile','requested',
  'account','avatar','notifications','settings','privacy','language','after'];

export function acceptsCalls(stack:readonly Page[]){
  const top=stack.at(-1);
  return !top||interruptible.includes(top.kind);
}

/** An unanswered incoming call returns to the page it covered. */
export function afterRoom<T extends Page>(stack:readonly T[],incoming:boolean,connected:boolean){
  if(connected)return [{kind:'after' as const}];
  if(incoming)return stack.slice(0,-1);
  return stack.length>1?[{kind:'agenda' as const}]:[];
}
