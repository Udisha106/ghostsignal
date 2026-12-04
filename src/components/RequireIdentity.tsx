import { Navigate, Outlet } from 'react-router-dom'
import { useIdentity } from '../hooks/useIdentity'

export function RequireIdentity() {
  const { identity } = useIdentity()
  if (!identity) return <Navigate to="/" replace />
  return <Outlet />
}