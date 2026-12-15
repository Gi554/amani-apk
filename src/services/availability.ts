type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;

export function createAvailability(get:Get) {
  return async function list(slug:string, signal?:AbortSignal) {
    if (!/^[\w-]+$/.test(slug)) throw new Error('invalid-professional');
    const reply = await get('/api/availability-slots/?professional='+encodeURIComponent(slug)+'&status=AVAILABLE',signal);
    if (reply.status !== 200) throw new Error('slots-unavailable');
    const data = reply.data as {results?:unknown} | null;
    const rows: unknown = Array.isArray(data) ? data : data?.results;
    if (!Array.isArray(rows)) throw new Error('invalid-slots');
    const now = Date.now();
    return rows.flatMap((row:Record<string,unknown>) => {
      if (row?.status !== 'AVAILABLE') return [];
      const {id, professional, starts_at:start, ends_at:end} = row;
      if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0 ||
          typeof professional !== 'number' || !Number.isSafeInteger(professional) || professional <= 0 ||
          typeof start !== 'string' || typeof end !== 'string' ||
          !(Date.parse(end) > Date.parse(start) && Date.parse(start) > now)) return [];
      return [{id,professional,start,end}];
    }).sort((a,b)=> Date.parse(a.start)-Date.parse(b.start));
  };
}
