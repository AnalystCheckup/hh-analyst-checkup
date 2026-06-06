import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'

import { store } from './store/store'
import { App } from './App'

import '@hh.ru/magritte-reset-css/reset.css'
import '@hh.ru/magritte-fonts/hh_sans.css'
import '@hh.ru/magritte-fonts/Inter.css'
import './styles/main.scss'

const rootElement = document.getElementById('root')

if (rootElement === null) {
  throw new Error('Root element was not found.')
}

createRoot(rootElement).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
