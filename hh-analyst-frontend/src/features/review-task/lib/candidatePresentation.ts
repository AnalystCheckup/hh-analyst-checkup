type CandidateIdentity = {
  firstName: string | null
  lastName: string | null
  middleName?: string | null
  email: string
  fallback: string
}

export function getCandidatePresentation({
  firstName,
  lastName,
  middleName,
  email,
  fallback,
}: CandidateIdentity): { displayName: string; initials: string } {
  const normalizedFirstName = firstName?.trim() ?? ''
  const normalizedLastName = lastName?.trim() ?? ''
  const normalizedMiddleName = middleName?.trim() ?? ''
  const candidateName = [normalizedLastName, normalizedFirstName, normalizedMiddleName]
    .filter(Boolean)
    .join(' ')
  const initials = `${normalizedFirstName.charAt(0)}${normalizedLastName.charAt(0)}`.toUpperCase()

  return {
    displayName: candidateName || email.trim() || fallback,
    initials: initials || 'К',
  }
}
