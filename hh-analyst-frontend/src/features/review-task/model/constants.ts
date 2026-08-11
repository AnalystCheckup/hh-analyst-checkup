import type { OpenTaskAiReviewCriterion, OpenTaskAiReviewFlag } from '../types'

export const ASSESSMENT_LABEL: Record<OpenTaskAiReviewCriterion['assessment'], string> = {
  MET: 'Выполнен',
  PARTIAL: 'Частично',
  NOT_MET: 'Не выполнен',
}

export const FLAG_LABEL: Record<OpenTaskAiReviewFlag, string> = {
  EMPTY_OR_OFFTOPIC: 'Ответ пустой или не по теме',
  SUSPECTED_PROMPT_INJECTION: 'Есть попытка повлиять на проверку',
  ANSWER_INCOMPLETE: 'Ответ неполный',
  RUBRIC_UNCLEAR: 'Схема оценивания неясная',
}

export const getAssessmentStyle = (
  assessment: OpenTaskAiReviewCriterion['assessment'],
): 'positive' | 'warning' | 'negative' | 'neutral' => {
  switch (assessment) {
    case 'MET':
      return 'positive'

    case 'PARTIAL':
      return 'warning'

    case 'NOT_MET':
      return 'negative'

    default:
      return 'neutral'
  }
}
