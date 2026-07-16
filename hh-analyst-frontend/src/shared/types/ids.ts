type Id<T extends string> = number & { readonly __brand: T }

export type CandidateId = Id<'Candidate'>
export type AssignmentId = Id<'Assignment'>
export type OpenTaskId = Id<'OpenTask'>
export type AnswerId = Id<'Answer'>
export type ReviewId = Id<'Review'>
export type FileId = Id<'File'>
