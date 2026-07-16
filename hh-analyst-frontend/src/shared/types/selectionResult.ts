export const selectionResultOptions = ['PENDING', 'PASS', 'REJECT'] as const

export type SelectionResult = (typeof selectionResultOptions)[number]
