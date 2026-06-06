import type { ReactElement, ReactNode } from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { BreakpointProvider } from '@hh.ru/magritte-ui'
import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { store } from '@/app/store'

type RenderWithProvidersOptions = Omit<RenderOptions, 'wrapper'> & {
  route?: string
  wrapper?: (children: ReactNode) => ReactNode
}

export const renderWithProviders = (
  ui: ReactElement,
  { route = '/', wrapper, ...renderOptions }: RenderWithProvidersOptions = {},
) => {
  const TestProviders = ({ children }: { children: ReactNode }) => {
    const content = wrapper ? wrapper(children) : children

    return (
      <BreakpointProvider>
        <Provider store={store}>
          <MemoryRouter initialEntries={[route]}>{content}</MemoryRouter>
        </Provider>
      </BreakpointProvider>
    )
  }

  return {
    user: userEvent.setup(),
    ...render(ui, { wrapper: TestProviders, ...renderOptions }),
  }
}

export * from '@testing-library/react'
