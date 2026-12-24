import {spiritualPrice} from './chatUnlock.ts';

type Get = (path: string, options?: {signal?:AbortSignal}) => Promise<{status:number;data:unknown}>;
const root = '/api/public/professionals/';
const slugPattern = /^[a-zA-Z0-9_-]+$/;

function parse(value:unknown) {
  const p = value as Record<string,unknown> | null;
  const text = (v:unknown) => typeof v === 'string' ? v.trim() : '';
  if (!p || !slugPattern.test(text(p.slug)) || !text(p.full_name)) throw new Error('invalid-professional');
  const role = text(p.role);
  const volunteer = role === 'VOLUNTEER';
  const price = volunteer ? spiritualPrice : p.current_price ?? p.consultation_price;
  return {
    slug: text(p.slug), name: text(p.full_name), specialty: text(p.specialty), role,
    bio: text(p.bio), available: p.is_available === true,
    languages: Array.isArray(p.languages) ? p.languages.map(text).filter(Boolean) : [],
    // Titles only. The server never sends the documents.
    certifications: Array.isArray(p.certifications) ? [...new Set(p.certifications.map(text).filter(Boolean))] : [],
    price: (typeof price === 'number' && Number.isFinite(price)) ? String(price) : text(price) || null,
    currency: volunteer ? 'XOF' : text(p.price_currency) || null,
    avatarUrl: text(p.avatar_url) || null,
  };
}

export function createDirectory(get: Get) {
  async function list(signal?: AbortSignal) {
    const {status,data} = await get(root,{signal});
    if (status !== 200 || !Array.isArray(data)) throw new Error('directory-unavailable');
    return data.map(parse);
  }
  async function detail(slug: string, signal?:AbortSignal) {
    if (!slugPattern.test(slug)) throw new Error('invalid-slug');
    const {status,data} = await get(root + slug + '/', {signal});
    if (status === 404) throw new Error('professional-not-found');
    if (status !== 200) throw new Error('directory-unavailable');
    const profile = parse(data);
    if (profile.slug !== slug) throw new Error('invalid-professional');
    return profile;
  }
  return {list,detail};
}
