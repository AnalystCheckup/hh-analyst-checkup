import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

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

    return <MemoryRouter initialEntries={[route]}>{content}</MemoryRouter>
  }

  return {
    user: userEvent.setup(),
    ...render(ui, { wrapper: TestProviders, ...renderOptions }),
  }
}

export * from '@testing-library/react'
