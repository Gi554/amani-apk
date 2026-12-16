import { createContext, useContext } from 'react';
import { defaultAvatar, type AvatarChoice } from './avatar';

const AvatarContext = createContext<AvatarChoice>(defaultAvatar);

/** À poser une seule fois autour de l'app : tous les portraits de la personne suivent son choix. */
export const AvatarProvider = AvatarContext.Provider;
export const useAvatar = (): AvatarChoice => useContext(AvatarContext);
