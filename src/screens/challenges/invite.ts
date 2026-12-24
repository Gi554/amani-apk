/**
 * Message à partager. Il ne parle ni de santé, ni de ce que fait la personne qui invite.
 * `link` : page de téléchargement officielle, quand elle existe.
 */
export const inviteMessage = (code: string, link?: string): string =>
  [
    'Je te partage Amani, un endroit pour souffler, écrire et parler avec quelqu’un.',
    `Mon code : ${code}. Il t’offre un petit cadeau de bienvenue.`,
    link,
  ]
    .filter(Boolean)
    .join('\n');

/** Un code recopié à la main : espaces et minuscules ne comptent pas. */
export const cleanCode = (text: string): string => text.replace(/\s+/g, '').toUpperCase();
