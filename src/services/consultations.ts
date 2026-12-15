type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
const root = '/api/consultations/';
function parse(value:unknown) {
  const row=value as Record<string,unknown> | null;
  if (!row || typeof row.id!=='number' || !Number.isSafeInteger(row.id) ||
      typeof row.status!=='string' || typeof row.mode!=='string') throw new Error('invalid-consultation');
  return {
    id:row.id, status:row.status, mode:row.mode,
    date:typeof row.scheduled_for==='string' ? row.scheduled_for : null,
    minutes:typeof row.duration_minutes==='number' ? row.duration_minutes : null,
    paymentStatus:typeof row.payment_status==='string' ? row.payment_status : null,
    paymentRequired:row.payment_required===true,
  };
}
export function createConsultations(get:Get) {
  async function list(signal?:AbortSignal) {
    const {status,data} = await get(root,signal);
    const rows=Array.isArray(data) ? data : (data as {results?:unknown}|null)?.results;
    if (status!==200 || !Array.isArray(rows)) throw new Error('agenda-unavailable');
    return rows.map(parse);
  }
  async function detail(id:number,signal?:AbortSignal) {
    if (!Number.isSafeInteger(id) || id<=0) throw new Error('invalid-id');
    const {status,data}=await get(root+id+'/',signal);
    if (status===404) throw new Error('consultation-not-found');
    if (status!==200) throw new Error('consultation-unavailable');
    const row=parse(data);
    if (row.id!==id) throw new Error('invalid-consultation');
    return row;
  }
  return {list,detail};
}
