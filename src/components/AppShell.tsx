import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { Navigation } from './Navigation'
import { StatusIndicator } from './StatusIndicator'

const navItems = [
  { id: '/dashboard', label: 'Home' },
  { id: '/contacts', label: 'Contacts' },
  { id: '/compose', label: 'Send' },
  { id: '/scan', label: 'Scan' },
  { id: '/history', label: 'History' },
]

export function AppShell() {
  const online = useOnlineStatus()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const activeId =
    navItems.find((i) => pathname === i.id || pathname.startsWith(i.id + '/'))?.id ?? ''

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col">
      <header className="flex items-center justify-between border-b border-ink-700 px-4 py-3">
        <span className="font-mono text-lg tracking-widest text-pager-500">
          GHOSTSIGNAL
        </span>
        <StatusIndicator status={online ? 'online' : 'offline'} />
      </header>
      <main className="flex-1 p-4">
        <Outlet />
      </main>
      <div className="sticky bottom-0 bg-ink-950 p-2">
        <Navigation
          items={navItems}
          activeId={activeId}
          onSelect={(id) => navigate(id)}
        />
      </div>
    </div>
  )
}