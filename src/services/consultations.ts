type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
/** Adresse utilisable d'une vraie photo, ou `null`. Voir `photoUrl`. */
type Photo = (source:unknown) => string|null;
const root = '/api/consultations/';
function parse(value:unknown,photo:Photo=()=>null) {
  const row=value as Record<string,unknown> | null;
  if (!row || typeof row.id!=='number' || !Number.isSafeInteger(row.id) || row.id<1 ||
      typeof row.status!=='string' || typeof row.mode!=='string') throw new Error('invalid-consultation');
  const connection=row.connection_detail as {professional_id?:unknown;professional_detail?:{user_id?:number;display_name?:string;avatar_url?:unknown;current_price?:unknown;price_currency?:unknown}}|null;
  const pro=connection?.professional_detail;
  return {
    professionalId:typeof connection?.professional_id==='number'&&Number.isSafeInteger(connection.professional_id)&&
      connection.professional_id>0?connection.professional_id:undefined,
    slotId:typeof row.availability_slot==='number'?row.availability_slot:null,
    receiver:row.payment_required===false&&typeof pro?.user_id==='number'?pro.user_id:undefined,
    professionalName:typeof pro?.display_name==='string'&&!pro.display_name.includes('@')?pro.display_name:undefined,
    photoUrl:photo(pro?.avatar_url),
    id:row.id, status:row.status, mode:row.mode,
    date:typeof row.scheduled_for==='string' ? row.scheduled_for : null,
    minutes:typeof row.duration_minutes==='number' ? row.duration_minutes : null,
    price:typeof pro?.current_price==='string'?pro.current_price:null,
    currency:typeof pro?.price_currency==='string'?pro.price_currency:null,
    paymentStatus:typeof row.payment_status==='string' ? row.payment_status : null,
    paymentRequired:row.payment_required===true,
  };
}
/** Sans `photo`, aucune photo n'est retenue. */
export function createConsultations(get:Get,photo?:Photo) {
  async function list(signal?:AbortSignal) {
    const visits=new Map<number,ReturnType<typeof parse>>();
    for(let page=1;page<=100;page++){
      if(signal?.aborted)throw Error('cancelled');
      // Keep authenticated requests on our own API even when next is an absolute URL.
      const {status,data}=await get(page===1?root:root+'?page='+page,signal);
      if(signal?.aborted)throw Error('cancelled');
      const result=data as {results?:unknown;next?:unknown;count?:unknown}|null;
      const rows=Array.isArray(data)?data:result?.results;
      if(status!==200||!Array.isArray(rows))throw Error('agenda-unavailable');
      const previous=visits.size;
      for(const row of rows){
        const item=parse(row,photo);
        visits.set(item.id,item);
      }
      if(!result?.next){
        if(typeof result?.count==='number'&&visits.size<result.count)throw Error('agenda-incomplete');
        return [...visits.values()];
      }
      if(visits.size===previous)break;
    }
    throw Error('agenda-incomplete');
  }
  async function detail(id:number,signal?:AbortSignal) {
    if (!Number.isSafeInteger(id) || id<=0) throw new Error('invalid-id');
    const {status,data}=await get(root+id+'/',signal);
    if (status===404) throw new Error('consultation-not-found');
    if (status!==200) throw new Error('consultation-unavailable');
    const row=parse(data,photo);
    if (row.id!==id) throw new Error('invalid-consultation');
    return row;
  }
  return {list,detail};
}

type Visit=ReturnType<typeof parse>;
type Post=(path:string,payload:unknown)=>Promise<Reply>;

export function canChangeVisit(item:Visit){
  return Number.isSafeInteger(item.id)&&item.id>0&&
    ['REQUESTED','SCHEDULED','CONFIRMED'].includes(item.status);
}

type MoveSlot={id:number;professional:number;start:string;end:string};
export function canMoveVisit(item:Visit):item is Visit & {professionalId:number;mode:'AUDIO'|'VIDEO'|'CHAT'}{
  return canChangeVisit(item)&&item.professionalId!==undefined&&['AUDIO','VIDEO','CHAT'].includes(item.mode);
}
export function isAlternative(item:Visit,slot:MoveSlot){
  return canMoveVisit(item)&&item.professionalId===slot.professional&&slot.id!==item.slotId&&
    Number.isSafeInteger(slot.id)&&slot.id>0&&Date.parse(slot.start)>Date.now()&&
    Date.parse(slot.end)>Date.parse(slot.start)&&(!item.date||Date.parse(item.date)!==Date.parse(slot.start));
}

export function createVisitChanges(agenda:Pick<ReturnType<typeof createConsultations>,'detail'>,post:Post){
  const pending=new Set<number>();
  async function change(item:Visit,submit:()=>Promise<Visit>){
    if(!canChangeVisit(item))throw Error('invalid-visit');
    if(pending.has(item.id))throw Error('visit-in-progress');
    pending.add(item.id);
    try{
      // The patient confirmed the appointment they saw, not a later change of time or format.
      const live=await agenda.detail(item.id);
      if(live.id!==item.id||live.status!==item.status||live.date!==item.date||
        live.mode!==item.mode||live.minutes!==item.minutes||live.paymentStatus!==item.paymentStatus||
        live.paymentRequired!==item.paymentRequired||live.slotId!==item.slotId||
        live.professionalId!==item.professionalId)throw Error('visit-changed');
      return await submit();
    }finally{pending.delete(item.id);}
  }
  function cancel(item:Visit){
    return change(item,async()=>{
      const {status,data}=await post(root+item.id+'/cancel/',{});
      if(status!==200)throw Error('visit-unconfirmed');
      const saved=parse(data);
      if(saved.id!==item.id||saved.status!=='CANCELLED')throw Error('visit-unconfirmed');
      return saved;
    });
  }
  function reschedule(item:Visit,slot:MoveSlot){
    return change(item,async()=>{
      if(!isAlternative(item,slot))throw Error('invalid-slot');
      const {status,data}=await post(root+item.id+'/reschedule/',{availability_slot:slot.id});
      const error=(data as {error?:unknown}|null)?.error;
      if(status===409||(status===400&&
         (error==='This slot is not available.'||error==='This slot is in the past.')))throw Error('slot-conflict');
      if(status!==200)throw Error('visit-unconfirmed');
      const saved=parse(data);
      if(saved.id!==item.id||saved.slotId!==slot.id||saved.professionalId!==item.professionalId||
        saved.mode!==item.mode||!saved.date||Date.parse(saved.date)!==Date.parse(slot.start)||
        !['REQUESTED','CONFIRMED'].includes(saved.status))throw Error('visit-unconfirmed');
      return saved;
    });
  }
  return {cancel,reschedule};
}

export function canJoin(item:ReturnType<typeof parse>,now=Date.now()){
  if(!item.receiver||item.paymentRequired||!item.date||!item.minutes||
    !['CONFIRMED','IN_PROGRESS'].includes(item.status)||!['AUDIO','VIDEO'].includes(item.mode))return false;
  const time=Date.parse(item.date);
  return time-600000<=now&&now<=time+item.minutes*60000;
}
