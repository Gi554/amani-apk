type Tokens = { access: string; refresh: string };
type Vault = { read(): Promise<Tokens | null>; write(pair: Tokens): Promise<void>; clear(): Promise<void> };
type Reply = { status: number; data: unknown };
type Post = (path: string, body: unknown) => Promise<Reply>;

export function createPatientSession(vault: Vault, post: Post) {
  let generation = 0;
  let queue = Promise.resolve();
  function serialize<T>(job: () => Promise<T>) {
    const next = queue.then(job);
    queue = next.then(() => {}, () => {});
    return next;
  }
  let active = true;
  function logout() {
    generation++;
    active = false;
    return serialize(() => vault.clear());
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

  // Only retry reads. Payments and other writes must never be replayed implicitly.
  async function read<T extends Reply>(get: (access: string) => Promise<T>): Promise<T> {
    const epoch = generation;
    const tokens = await serialize(() => vault.read());
    check(epoch);
    if (!tokens) throw new Error('session-ended');
    const result = await get(tokens.access);
    check(epoch);
    if (result.status !== 401) return result;
    const latest = await serialize(() => vault.read());
    check(epoch);
    if (!latest) throw new Error('session-ended');
    let token = latest.access;
    if (token === tokens.access) {
      if (pending?.epoch !== epoch) {
        const promise = renew(latest, epoch).finally(() => {
          if (pending?.epoch === epoch) pending = undefined;
        });
        pending = { epoch, promise };
      }
      token = await pending.promise;
    }
    check(epoch);
    const retried = await get(token);
    check(epoch);
    return retried;
  }
  return { login, logout, read };
}
