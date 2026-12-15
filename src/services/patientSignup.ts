type Signup = {
  firstName: string; lastName: string; email: string; phone: string;
  gender: 'MALE' | 'FEMALE'; password: string; confirmation: string;
  pseudonym?: string; usePseudonym: boolean;
};
type Post = (path: string, payload: unknown) => Promise<{status: number; data: unknown}>;

export function createPatientSignup(post: Post) {
  return async function signup(input: Signup) {
    const email = input.email.trim().toLowerCase();
    const phone = input.phone.replace(/[\s().-]/g, '').replace(/^00/, '+');
    const pseudonym = input.pseudonym?.trim() ?? '';
    if (!input.firstName.trim() || !input.lastName.trim() || !email ||
        !['MALE','FEMALE'].includes(input.gender)) throw new Error('invalid-fields');
    if (!/^\+[1-9]\d{8,14}$/.test(phone)) throw new Error('invalid-phone');
    if (input.usePseudonym && !pseudonym) throw new Error('missing-pseudonym');
    if (input.password.length < 8 || input.password !== input.confirmation) {
      throw new Error('invalid-password');
    }
    const {status, data} = await post('/api/patients/create/', {
      first_name: input.firstName.trim(), last_name: input.lastName.trim(), email,
      phone_number: phone, gender: input.gender, password: input.password,
      use_pseudonym: input.usePseudonym, pseudonym: input.usePseudonym ? pseudonym : '',
    });
    if (status === 429) throw new Error('rate-limited');
    if (status === 400) throw new Error('invalid-fields');
    if (status !== 201) throw new Error('signup-unavailable');
    const result = data as {email?: unknown; recovery_code?: unknown} | null;
    if (typeof result?.email !== 'string' || result.email.trim().toLowerCase() !== email) {
      throw new Error('unexpected-response');
    }
    // Keep the optional recovery code transient, separate from the OTP payload.
    return {
      challenge: {email, purpose: 'ACCOUNT_VERIFICATION' as const},
      recoveryCode: typeof result.recovery_code === 'string' ? result.recovery_code : null,
    };
  };
}
