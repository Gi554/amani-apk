type Reply = {status:number; data:unknown};
type Get = (path: string, options: {token: string; signal?: AbortSignal}) => Promise<Reply>;
type Read = (request: (token: string) => Promise<Reply>) => Promise<Reply>;

export function createPatientProfile(get: Get, read: Read) {
  return async function load(signal?: AbortSignal) {
    const {status,data} = await read(token => get('/api/patients/me/', {token,signal}));
    if (status === 401) throw new Error('session-ended');
    if (status !== 200) throw new Error('profile-unavailable');
    const p = data as Record<string,unknown> | null;
    if (!p || !['number','string'].includes(typeof p.id) || typeof p.use_pseudonym !== 'boolean') {
      throw new Error('unexpected-profile');
    }
    const text = (value:unknown) => typeof value === 'string' ? value.trim() : '';
    const displayName = p.use_pseudonym ? text(p.pseudonym) :
      text(p.display_name) || text(p.full_name) || text(p.first_name);
    return {
      id: String(p.id),
      ...(typeof p.user_id==='number' && Number.isSafeInteger(p.user_id) && p.user_id>0 ? {userId:String(p.user_id)} : {}),
      displayName: displayName || 'Patient',
      usesPseudonym: p.use_pseudonym,
      avatarUrl: p.use_pseudonym ? null : text(p.avatar_url) || null,
      avatarId: text(p.avatar_preset_id) || null,
      onboardingComplete: !!p.onboarding_completed_at,
    };
  };
}
