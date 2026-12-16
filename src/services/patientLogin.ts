type Post = (path: string, payload: unknown, options?: { signal?: AbortSignal }) =>
  Promise<{ status: number; data: unknown }>;

export type OtpChallenge = Readonly<{
  email: string;
  purpose: 'LOGIN_2FA' | 'ACCOUNT_VERIFICATION';
}>;

export type PatientTokens = Readonly<{ access: string; refresh: string }>;

type Reason = 'missing-fields' | 'invalid-credentials' | 'access-denied' |
  'invalid-code' | 'rate-limited' | 'unavailable' | 'unexpected-response';

export class PatientLoginError extends Error {
  readonly reason: Reason;
  constructor(reason: Reason) {
    super(reason);
    this.reason = reason;
    this.name = 'PatientLoginError';
  }
}

function fields(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function failure(status: number, step: 'login' | 'otp'): never {
  if (status === 429) throw new PatientLoginError('rate-limited');
  if (status >= 500) throw new PatientLoginError('unavailable');
  if (status === 403) throw new PatientLoginError('access-denied');
  if ([400, 401, 404].includes(status)) {
    throw new PatientLoginError(step === 'otp' ? 'invalid-code' : 'invalid-credentials');
  }
  throw new PatientLoginError('unexpected-response');
}

/** Inject createApi(origin).post. No credentials or challenges are persisted here. */
export function createPatientLogin(post: Post) {
  async function start(email: string, password: string, signal?: AbortSignal): Promise<OtpChallenge> {
    const address = email.trim().toLowerCase();
    if (!address || !password) throw new PatientLoginError('missing-fields');
    const { status, data } = await post('/api/patients/login/', { email: address, password }, { signal });
    const body = fields(data);
    const activation = status === 403 && body.verification_required === true;
    if (!activation && !(status === 200 && body['2fa_required'] === true)) {
      return failure(status, 'login');
    }
    if (typeof body.email !== 'string' || body.email.trim().toLowerCase() !== address) {
      throw new PatientLoginError('unexpected-response');
    }
    return { email: address, purpose: activation ? 'ACCOUNT_VERIFICATION' : 'LOGIN_2FA' };
  }

  async function verify(challenge: OtpChallenge, input: string, signal?: AbortSignal): Promise<PatientTokens> {
    const code = input.trim();
    if (!/^[0-9]{6}$/.test(code)) throw new PatientLoginError('invalid-code');
    const { email, purpose } = challenge;
    const { status, data } = await post('/api/verify-otp/', { email, code, purpose }, { signal });
    if (status !== 200) return failure(status, 'otp');
    const { access, refresh } = fields(data);
    if (typeof access !== 'string' || !access.trim() || typeof refresh !== 'string' || !refresh.trim()) {
      throw new PatientLoginError('unexpected-response');
    }
    return { access, refresh };
  }

  async function resendActivation(challenge: OtpChallenge, signal?: AbortSignal) {
    if (challenge.purpose !== 'ACCOUNT_VERIFICATION' || !challenge.email.trim()) {
      throw new PatientLoginError('access-denied');
    }
    const { status, data } = await post('/api/resend-otp/', {
      email: challenge.email.trim().toLowerCase(), purpose: challenge.purpose,
    }, { signal });
    if (status === 429) throw new PatientLoginError('rate-limited');
    const reply = fields(data);
    if (status !== 200 || typeof reply.message !== 'string' || !reply.message.trim() || 'error' in reply) {
      throw new PatientLoginError('unavailable');
    }
  }

  return { start, verify, resendActivation };
}
