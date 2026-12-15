import type { IconName } from '../../components';
import type { BandColor } from '../../theme';

/** Types de contenu du serveur. */
export type ResourceKind = 'DOCUMENT' | 'VIDEO' | 'IMAGE' | 'AUDIO' | 'PODCAST';

export interface Resource {
  id: number;
  title: string;
  kind: string;
  description: string;
  /** Vrai s'il existe un fichier ou un lien à ouvrir. */
  openable: boolean;
}

interface KindLook {
  label: string;
  action: string;
  icon: IconName;
  color: BandColor;
}

const looks: Record<ResourceKind, KindLook> = {
  DOCUMENT: { label: 'Lecture', action: 'Ouvrir le document', icon: 'journal', color: 'palm' },
  VIDEO: { label: 'Vidéo', action: 'Regarder', icon: 'video', color: 'sky' },
  IMAGE: { label: 'Image', action: 'Voir l’image', icon: 'eye', color: 'orchid' },
  AUDIO: { label: 'Audio', action: 'Écouter', icon: 'play', color: 'lilac' },
  PODCAST: { label: 'Podcast', action: 'Écouter', icon: 'play', color: 'mango' },
};

export const lookOf = (kind: string): KindLook =>
  kind in looks ? looks[kind as ResourceKind] : looks.DOCUMENT;
