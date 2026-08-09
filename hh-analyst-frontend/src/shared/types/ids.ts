export type IdBrand =
  | 'User'
  | 'Candidate'
  | 'Assignment'
  | 'Task'
  | 'Test'
  | 'Answer'
  | 'Review'
  | 'File'
  | 'University'
export type Id<T extends IdBrand> = number & { readonly __brand: T }

export type UserId = Id<'User'>
export type CandidateId = Id<'Candidate'>
export type AssignmentId = Id<'Assignment'>
export type TaskId = Id<'Task'>
export type TestId = Id<'Test'>
export type AnswerId = Id<'Answer'>
export type ReviewId = Id<'Review'>
export type FileId = Id<'File'>
export type UniversityId = Id<'University'>

export function toId<TBrand extends IdBrand>(value: number, _brand: TBrand): Id<TBrand> {
  return value as Id<TBrand>
}

export function parsePositiveId<TBrand extends IdBrand>(
  value: string | undefined,
  brand: TBrand,
): Id<TBrand> | null {
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? toId(parsed, brand) : null
}
