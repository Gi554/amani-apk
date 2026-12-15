export interface QuestionnaireSummary {
  slug: string;
  title: string;
  description: string;
}

export interface Question {
  id: number;
  text: string;
  help: string;
  min: number;
  max: number;
}

export interface Questionnaire extends QuestionnaireSummary {
  disclaimer: string;
  questions: readonly Question[];
}

export interface QuestionnaireResult {
  id: number;
  title: string;
  /** Repère rédigé par l'équipe ou le spécialiste, par exemple une intensité. */
  label: string;
  description: string;
  /** Date ISO. */
  date: string | null;
  /** `PRIVATE` ou `SHARED_WITH_PRO`. */
  visibility: string;
}
