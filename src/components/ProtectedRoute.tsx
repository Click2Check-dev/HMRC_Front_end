import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/lib/authContext'

export function ProtectedRoute() {
  const { status } = useAuth()

  if (status === 'checking') {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
        Checking session&hellip;
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
