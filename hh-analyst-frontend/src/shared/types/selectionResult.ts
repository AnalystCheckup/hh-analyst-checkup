export const selectionResultOptions = ['NOT_SUBMITTED', 'PENDING', 'PASS', 'REJECT'] as const

export type SelectionResult = (typeof selectionResultOptions)[number]
