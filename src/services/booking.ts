type Reply = {status:number; data:unknown};
type Post = (path:string, payload:unknown) => Promise<Reply>;
type Slot = {id:number; professional:number};
type Mode = 'AUDIO' | 'VIDEO' | 'CHAT';

export function createBooking(post:Post) {
  const pending = new Set<number>();
  return async function book(slot:Slot, mode:Mode) {
    const {id,professional} = slot;
    if (![id,professional].every(n=>Number.isSafeInteger(n) && n>0) ||
        !['AUDIO','VIDEO','CHAT'].includes(mode)) throw new Error('invalid-booking');
    if (pending.has(id)) throw new Error('booking-in-progress');
    pending.add(id);
    try {
      const {status,data} = await post('/api/consultations/', {
        professional, availability_slot:id, mode,
      });
      // The booking API currently returns a message instead of a machine-readable slot code.
      const error = (data as {error?:unknown} | null)?.error;
      if (status===409 || (status===400 &&
          (error==='This slot is not available.' || error==='This slot is in the past.'))) {
        throw new Error('slot-conflict');
      }
      if (status===403) throw new Error('booking-forbidden');
      if (status!==201) throw new Error([400,401,404,422,429].includes(status)?'booking-failed':'check-agenda');
      const result = data as Record<string,unknown> | null;
      const linked=(result?.connection_detail as {professional_id?:unknown}|null)?.professional_id;
      if (!result || result.availability_slot!==id || typeof result.id!=='number' ||
          !Number.isSafeInteger(result.id)||result.id<=0||
          (result.mode!==undefined&&result.mode!==mode)||
          (result.professional!==undefined&&result.professional!==professional)||
          (linked!==undefined&&linked!==professional)||
          typeof result.status!=='string'||!['REQUESTED','SCHEDULED','CONFIRMED'].includes(result.status)){
        throw new Error('check-agenda');
      }
      return {id:result.id,status:result.status,confirmed:result.status==='CONFIRMED'};
    } finally {
      pending.delete(id);
    }
  };
}
