import { BreakpointProvider } from '@hh.ru/magritte-ui'

import { AppRouter } from './providers/router'

export function App() {
  return (
    <BreakpointProvider>
      <AppRouter />
    </BreakpointProvider>
  )
}
