import { BrowserRouter, Route, Routes } from 'react-router'

import { MagicLinkPage } from '@pages/magic-link'
import { ProfilePage } from '@pages/profile'
import { RegisterPage } from '@pages/register'

import { PrivateRoute } from './PrivateRoute'

import { AdminPage } from '@/pages/admin-panel'
import { ForbiddenPage } from '@/pages/fordidden'
import { NotFoundPage } from '@/pages/not-found'
import { UnauthorizedPage } from '@/pages/unauthorized/UnauthorizedPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RegisterPage />} />
      <Route path="/magic-link" element={<MagicLinkPage />} />
      <Route
        path="/admin-panel"
        element={
          <PrivateRoute requiredRole="ADMIN">
            <AdminPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <ProfilePage />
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
