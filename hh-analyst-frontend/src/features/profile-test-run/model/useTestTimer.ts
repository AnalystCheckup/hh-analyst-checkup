import { useEffect, useState } from 'react'

function getRemainingSeconds(expiresAt: string): number {
  const diffMs = new Date(expiresAt).getTime() - Date.now()

  return Math.max(0, Math.round(diffMs / 1000))
}

export function useTestTimer(expiresAt: string | null) {
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    expiresAt ? getRemainingSeconds(expiresAt) : 0,
  )

  useEffect(() => {
    if (!expiresAt) {
      return undefined
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRemainingSeconds(getRemainingSeconds(expiresAt))

    const intervalId = window.setInterval(() => {
      setRemainingSeconds(getRemainingSeconds(expiresAt))
    }, 1000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [expiresAt])

  return {
    remainingSeconds,
    isExpired: remainingSeconds <= 0,
  }
}
