/**
 * Adresse complète d'une vraie photo, servie en HTTPS par notre serveur. `null` sinon.
 * Les avatars par défaut du site web (`/avatars/…svg`) ne sont pas des photos : Amani dessine
 * un portrait à la place.
 */
export function photoUrl(source:unknown,origin:string):string|null {
  if(typeof source!=='string'||!source.trim())return null;
  try{
    const url=new URL(source.trim(),origin);
    if(url.protocol!=='https:'||url.origin!==origin||url.username||url.password)return null;
    return url.pathname.startsWith('/avatars/')||/\.svg$/i.test(url.pathname)?null:url.href;
  }catch{return null;}
}
