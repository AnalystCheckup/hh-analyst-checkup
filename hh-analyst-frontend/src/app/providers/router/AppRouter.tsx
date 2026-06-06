import { BrowserRouter, Route, Routes } from 'react-router'

import { MagicLinkPage } from '@pages/magic-link'
import { RegisterPage } from '@pages/register'

import { PrivateRoute } from './PrivateRoute'

import { ForbiddenPage } from '@/pages/fordidden'
import { NotFoundPage } from '@/pages/not-found'
import { UnauthorizedPage } from '@/pages/unauthorized/UnauthorizedPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RegisterPage />} />
      <Route path="/magic-link" element={<MagicLinkPage />} />
      <Route // добавить потом сюда настояющую страницу профиля
        path="/profile"
        element={
          <PrivateRoute>
            <div>Profile</div>
          </PrivateRoute>
        }
      />
      <Route path="/401" element={<UnauthorizedPage />} />
      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
