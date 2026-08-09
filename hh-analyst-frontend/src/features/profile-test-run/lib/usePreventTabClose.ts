import { useEffect } from 'react'

export function usePreventTabClose(isActive: boolean): void {
  useEffect(() => {
    if (!isActive) {
      return undefined
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [isActive])
}
