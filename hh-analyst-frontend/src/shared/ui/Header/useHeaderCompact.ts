import { useSyncExternalStore } from 'react'

const HEADER_COMPACT_QUERY = '(max-width: 1167px)'

const getSnapshot = () => window.matchMedia(HEADER_COMPACT_QUERY).matches

const getServerSnapshot = () => false

const subscribe = (onChange: () => void) => {
  const mediaQuery = window.matchMedia(HEADER_COMPACT_QUERY)

  mediaQuery.addEventListener('change', onChange)

  return () => {
    mediaQuery.removeEventListener('change', onChange)
  }
}

export function useHeaderCompact() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
