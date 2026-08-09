export function isTestTimeUp(expiresAt: string | null): boolean {
  if (!expiresAt) {
    return false
  }

  return new Date(expiresAt).getTime() <= Date.now()
}
