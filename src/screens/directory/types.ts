/** Mêmes champs que le service de l'annuaire. */
export interface DirectoryProfessional {
  slug: string;
  name: string;
  specialty: string;
  /** `VOLUNTEER` : référent spirituel. `PROFESSIONAL` : spécialiste. */
  role: string;
  languages: readonly string[];
  /** Montant en texte, ou `null` si la séance est gratuite. */
  price: string | null;
  currency: string | null;
  /** Vraie photo, adresse complète. `null` pour un avatar par défaut. */
  photoUrl: string | null;
  available: boolean;
}

export interface DirectoryProfile extends DirectoryProfessional {
  bio: string;
  certifications?: readonly string[];
}

export const isSpiritual = (role: string): boolean => role === 'VOLUNTEER';
