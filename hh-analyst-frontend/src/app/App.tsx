import { BreakpointProvider } from '@hh.ru/magritte-ui'

import { AppRouter } from './providers/router'
import { SessionProvider } from './providers/session/SessionProvider'

export function App() {
  return (
    <BreakpointProvider>
      <SessionProvider>
        <AppRouter />
      </SessionProvider>
    </BreakpointProvider>
  )
}
