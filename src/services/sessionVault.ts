type SecureStore = {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
};

type Tokens = Readonly<{ access: string; refresh: string }>;

function valid(value: unknown): value is Tokens {
  if (!value || typeof value !== 'object') return false;
  const pair = value as Partial<Tokens>;
  return typeof pair.access === 'string' && !!pair.access.trim() &&
    typeof pair.refresh === 'string' && !!pair.refresh.trim();
}

/** Pass the expo-secure-store module. There is no unencrypted fallback. */
export function createSessionVault(store: SecureStore, environment: 'test' | 'production') {
  const key = 'amani.' + environment + '.patient.session.v1';
  async function clear() {
    try { await store.deleteItemAsync(key); }
    catch { await store.setItemAsync(key, 'null'); }
  }
  async function read(): Promise<Tokens | null> {
    const raw = await store.getItemAsync(key);
    if (raw === null || raw === 'null') return null;
    let value: unknown;
    try { value = JSON.parse(raw); } catch { value = null; }
    if (!valid(value)) {
      await clear();
      return null;
    }
    return { access: value.access, refresh: value.refresh };
  }
  async function write(tokens: Tokens) {
    if (!valid(tokens)) throw new Error('invalid-session');
    const { access, refresh } = tokens;
    await store.setItemAsync(key, JSON.stringify({ access, refresh }));
  }
  return { read, write, clear };
}
