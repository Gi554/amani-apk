type Post = (path: string, payload: unknown) => Promise<{status: number; data: unknown}>;
export function createPasswordRecovery(post: Post) {
  function check(status: number) {
    if (status === 429) throw new Error('rate-limited');
    if (status >= 500) throw new Error('reset-unavailable');
    if (status !== 200) throw new Error('reset-rejected');
  }
  async function request(address: string) {
    const email = address.trim().toLowerCase();
    if (!email) throw new Error('missing-email');
    const {status} = await post('/api/forgot-password/', {email});
    check(status);
    return {email};
  }
  async function reset(address: string, input: string, password: string, confirmation: string) {
    const email = address.trim().toLowerCase();
    const code = input.trim();
    if (!email) throw new Error('missing-email');
    if (!/^\d{6}$/.test(code)) throw new Error('invalid-code');
    if (password.length < 8 || password !== confirmation) throw new Error('invalid-password');
    const {status} = await post('/api/reset-password/', {email, code, new_password: password});
    check(status);
  }
  return {request,reset};
}
