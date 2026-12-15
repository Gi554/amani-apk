/**
 * Réponses d'orientation. Les identifiants sont ceux de `onboarding_answers` côté serveur,
 * déjà utilisés par l'app web : ne pas les renommer.
 */
export const onboardingNeeds = [
  { value: 'anxiety', label: 'Stress, anxiété' },
  { value: 'grief', label: 'Deuil ou perte' },
  { value: 'loneliness', label: 'Solitude' },
  { value: 'family', label: 'Famille, couple' },
  { value: 'faith', label: 'Foi, spiritualité' },
  { value: 'self', label: 'Confiance en soi' },
  { value: 'sleep', label: 'Sommeil, fatigue' },
  { value: 'work', label: 'Pression du quotidien' },
] as const;

export const onboardingStyles = [
  { value: 'listen', label: 'Écoute douce' },
  { value: 'practical', label: 'Pistes concrètes' },
  { value: 'clinical', label: 'Cadre thérapeutique' },
  { value: 'spiritual', label: 'Accompagnement spirituel' },
  { value: 'longterm', label: 'Suivi régulier' },
] as const;

export const onboardingIntensities = [
  { value: 'light', label: 'J’ai surtout besoin de parler' },
  { value: 'medium', label: 'Je veux un suivi' },
  { value: 'high', label: 'J’ai besoin d’aide rapidement' },
] as const;

export type OnboardingNeed = (typeof onboardingNeeds)[number]['value'];
export type OnboardingStyle = (typeof onboardingStyles)[number]['value'];
export type OnboardingIntensity = (typeof onboardingIntensities)[number]['value'];
