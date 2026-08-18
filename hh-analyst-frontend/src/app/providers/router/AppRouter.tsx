import { BrowserRouter, Navigate, Route, Routes } from 'react-router'

import { MagicLinkPage } from '@pages/magic-link'
import { ProfilePage } from '@pages/profile'
import { RegisterPage } from '@pages/register'

import { PrivateRoute } from './PrivateRoute'

import { SessionProvider } from '@/app/providers/session/SessionProvider'
import { AdminLoginPage } from '@/pages/admin-login'
import { AdminManagementPage } from '@/pages/admin-management'
import { AdminLayout } from '@/pages/admin-panel'
import { AdminTasksPage } from '@/pages/admin-panel-tasks'
import { AdminUsersPage } from '@/pages/admin-panel-users'
import { AdminProfilePage } from '@/pages/admin-profile'
import { ForbiddenPage } from '@/pages/fordidden'
import { NotFoundPage } from '@/pages/not-found'
import { TaskDetailPage } from '@/pages/profile-open-task/TaskDetailPage'
import { TasksPage } from '@/pages/profile-tasks'
import { TestIntroPage } from '@/pages/profile-test-intro'
import { TestRunPage } from '@/pages/profile-test-run'
import { ReviewPage } from '@/pages/review-page'
import { UnauthorizedPage } from '@/pages/unauthorized/UnauthorizedPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RegisterPage />} />
      <Route path="/magic-link" element={<MagicLinkPage />} />
      <Route path="/admin-login" element={<AdminLoginPage />} />
      <Route
        path="/admin-panel"
        element={
          <PrivateRoute requiredRole={['ADMIN', 'SUPER_ADMIN']}>
            <AdminLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="tasks" replace />} />
        <Route path="tasks" element={<AdminTasksPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="profile" element={<AdminProfilePage />} />
        <Route
          path="admins"
          element={
            <PrivateRoute requiredRole={['SUPER_ADMIN']}>
              <AdminManagementPage />
            </PrivateRoute>
          }
        />
        <Route path="users/reviews/:userId" element={<ReviewPage />} />
      </Route>
      <Route
        path="/profile"
        element={
          <PrivateRoute requiredRole={['CANDIDATE']}>
            <ProfilePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/profile/tasks"
        element={
          <PrivateRoute requiredRole={['CANDIDATE']}>
            <TasksPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/profile/tasks/:openTaskId"
        element={
          <PrivateRoute requiredRole={['CANDIDATE']}>
            <TaskDetailPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/profile/tests/:testId"
        element={
          <PrivateRoute requiredRole={['CANDIDATE']}>
            <TestIntroPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/profile/tests/:testId/run"
        element={
          <PrivateRoute requiredRole={['CANDIDATE']}>
            <TestRunPage />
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
      <SessionProvider>
        <AppRoutes />
      </SessionProvider>
    </BrowserRouter>
  )
}
