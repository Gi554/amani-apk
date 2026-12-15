type Post = (path: string, payload: unknown) => Promise<{status: number; data: unknown}>;
export function createPasswordRecovery(post: Post) {
  function check({status, data}: Awaited<ReturnType<Post>>) {
    if (status === 429) throw new Error('rate-limited');
    if (status >= 500) throw new Error('reset-unavailable');
    if (status !== 200) throw new Error('reset-rejected');
    const message = (data as {message?: unknown} | null)?.message;
    if (typeof message !== 'string' || !message.trim() || Object.keys(data as object).length !== 1) {
      throw new Error('reset-unavailable');
    }
  }
  async function request(address: string) {
    const email = address.trim().toLowerCase();
    if (!email) throw new Error('missing-email');
    const reply = await post('/api/forgot-password/', {email});
    check(reply);
    return {email};
  }
  async function reset(address: string, input: string, password: string, confirmation: string) {
    const email = address.trim().toLowerCase();
    const code = input.trim();
    if (!email) throw new Error('missing-email');
    if (!/^\d{6}$/.test(code)) throw new Error('invalid-code');
    if (password.length < 8 || password !== confirmation) throw new Error('invalid-password');
    const reply = await post('/api/reset-password/', {email, code, new_password: password});
    check(reply);
  }
  return {request,reset};
}
