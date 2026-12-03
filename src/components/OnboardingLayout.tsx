import { Outlet } from 'react-router-dom'

export function OnboardingLayout() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4">
      <p className="mb-6 text-center font-mono text-2xl tracking-widest text-pager-500">
        GHOSTSIGNAL
      </p>
      <Outlet />
    </div>
  )
}