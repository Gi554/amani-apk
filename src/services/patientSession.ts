type Tokens = { access: string; refresh: string };
type Vault = { read(): Promise<Tokens | null>; write(pair: Tokens): Promise<void>; clear(): Promise<void> };
type Reply = { status: number; data: unknown };
type Post = (path: string, body: unknown) => Promise<Reply>;

const base64url = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** Read only to renew in time. The server alone decides whether a token is valid. */
function expired(access: string) {
  // Decoded here: `atob` is not guaranteed on Android.
  let json = '';
  let bits = 0;
  let size = 0;
  for (const letter of access.split('.')[1] ?? '') {
    bits = ((bits << 6) | base64url.indexOf(letter)) & 0xffff;
    size += 6;
    if (size >= 8) {
      size -= 8;
      json += String.fromCharCode((bits >> size) & 0xff);
    }
  }
  try {
    const { exp } = JSON.parse(json) as { exp?: unknown };
    return typeof exp === 'number' && exp * 1000 <= Date.now() + 30_000;
  } catch { return false; }
}

export function createPatientSession(vault: Vault, post: Post, onClearFailure?: () => void) {
  let generation = 0;
  let queue = Promise.resolve();
  function serialize<T>(job: () => Promise<T>) {
    const next = queue.then(job);
    queue = next.then(() => {}, () => {});
    return next;
  }
  let active = true;
  let boundary = 0;
  const listeners = new Set<() => void>();
  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  }
  function logout() {
    generation++;
    active = false;
    const cleared = serialize(() => vault.clear());
    boundary++;
    listeners.forEach(listener => listener());
    return cleared.catch(error => {
      onClearFailure?.();
      throw error;
    });
  }
  async function available() {
    if (!active) return false;
    const epoch = generation;
    const tokens = await serialize(() => vault.read());
    return active && generation === epoch && !!tokens;
  }
  function login(tokens: Tokens) {
    const epoch = ++generation;
    active = false;
    return serialize(async () => {
      await vault.write(tokens);
      if (generation === epoch) active = true;
    });
  }
  function check(epoch: number) {
    if (!active || generation !== epoch) throw new Error('session-ended');
  }
  let pending: { epoch: number; promise: Promise<string> } | undefined;
  async function renew(previous: Tokens, epoch: number): Promise<string> {
    const reply = await post('/api/pro/token/refresh/', { refresh: previous.refresh });
    check(epoch);
    if (reply.status === 401 || reply.status === 403) {
      await logout();
      throw new Error('session-ended');
    }
    const data = reply.data as Partial<Tokens> | null;
    if (reply.status !== 200 || typeof data?.access !== 'string' || !data.access.trim()) {
      throw new Error('refresh-unavailable');
    }
    const pair = { access: data.access, refresh: typeof data.refresh === 'string' && data.refresh.trim()
      ? data.refresh : previous.refresh };
    await serialize(async () => { check(epoch); await vault.write(pair); });
    check(epoch);
    return pair.access;
  }

  // Share only a pending secure-store read, never retain credentials between requests.
  let lookup: {epoch:number;promise:Promise<Tokens|null>} | undefined;
  function readOnce(epoch:number){
    if(lookup?.epoch===epoch)return lookup.promise;
    const promise=serialize(()=>{check(epoch);return vault.read();}).finally(()=>{
      if(lookup?.promise===promise)lookup=undefined;
    });
    lookup={epoch,promise};
    return promise;
  }

  async function credentials(epoch: number) {
    check(epoch);
    const tokens = await readOnce(epoch);
    check(epoch);
    if (!tokens) {
      await logout();
      throw new Error('session-ended');
    }
    return tokens;
  }

  /** One renewal at a time, skipped when the stored token already changed. */
  async function renewed(used: string, epoch: number) {
    const latest = await credentials(epoch);
    check(epoch);
    if (latest.access !== used) return latest.access;
    if (pending?.epoch !== epoch) {
      const promise = renew(latest, epoch).finally(() => {
        if (pending?.epoch === epoch) pending = undefined;
      });
      pending = { epoch, promise };
    }
    return pending.promise;
  }

  // Never replay a mutation, even when the server returns 401.
  // The session is renewed before sending, or after a 401 for the person's next attempt.
  async function write<T extends Reply>(send: (access: string) => Promise<T>): Promise<T> {
    const epoch = generation;
    const tokens = await credentials(epoch);
    let token = tokens.access;
    if (expired(token)) {
      // The phone clock may be wrong: without a renewal, let the server decide.
      token = await renewed(token, epoch).catch(() => token);
    }
    check(epoch);
    const result = await send(token);
    check(epoch);
    if (result.status === 401) await renewed(token, epoch).catch(() => {});
    check(epoch);
    return result;
  }

  // Only retry reads. Payments and other writes must never be replayed implicitly.
  async function read<T extends Reply>(get: (access: string) => Promise<T>): Promise<T> {
    const epoch = generation;
    const tokens = await credentials(epoch);
    check(epoch);
    const result = await get(tokens.access);
    check(epoch);
    if (result.status !== 401) return result;
    const token = await renewed(tokens.access, epoch);
    check(epoch);
    const retried = await get(token);
    check(epoch);
    return retried;
  }
  return { login, logout, read, write, available, subscribe, boundary: () => boundary };
}
