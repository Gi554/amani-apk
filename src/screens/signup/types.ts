export type SignupGender = 'FEMALE' | 'MALE';

/** Mêmes noms que l'entrée du service d'inscription. */
export interface SignupValues {
  usePseudonym: boolean;
  pseudonym: string;
  firstName: string;
  lastName: string;
  gender: SignupGender;
  email: string;
  phone: string;
  password: string;
}

/** Motifs d'échec du service d'inscription. Toute autre valeur donne un message général. */
export type SignupErrorReason =
  | 'invalid-fields'
  | 'invalid-phone'
  | 'missing-pseudonym'
  | 'invalid-password'
  | 'rate-limited'
  | 'signup-unavailable'
  | 'unexpected-response';

export type SignupDraft = Omit<SignupValues, 'gender'> & { gender: SignupGender | null };

export interface StepProps {
  draft: SignupDraft;
  onChange: (patch: Partial<SignupDraft>) => void;
  onNext: () => void;
  onBack: () => void;
}

export const STEP_COUNT = 4;
