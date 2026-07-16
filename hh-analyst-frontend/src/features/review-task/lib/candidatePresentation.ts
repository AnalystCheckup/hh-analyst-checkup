type CandidateIdentity = {
  firstName: string | null
  lastName: string | null
  email: string
  fallback: string
}

export function getCandidatePresentation({
  firstName,
  lastName,
  email,
  fallback,
}: CandidateIdentity): { displayName: string; initials: string } {
  const normalizedFirstName = firstName?.trim() ?? ''
  const normalizedLastName = lastName?.trim() ?? ''
  const candidateName = [normalizedFirstName, normalizedLastName].filter(Boolean).join(' ')
  const initials = `${normalizedFirstName.charAt(0)}${normalizedLastName.charAt(0)}`.toUpperCase()

  return {
    displayName: candidateName || email.trim() || fallback,
    initials: initials || 'К',
  }
}
