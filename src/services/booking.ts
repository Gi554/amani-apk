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
      if (status!==201) throw new Error('booking-failed');
      const result = data as Record<string,unknown> | null;
      if (!result || result.availability_slot!==id || typeof result.id!=='number' ||
          typeof result.status!=='string') throw new Error('check-agenda');
      return {id:result.id,status:result.status,confirmed:result.status==='CONFIRMED'};
    } finally {
      pending.delete(id);
    }
  };
}
