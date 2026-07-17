import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { Sidebar } from '@/components/Sidebar'
import { Topbar } from '@/components/Topbar'

export function AppLayout() {
  const currentUser = useAuthStore((s) => s.currentUser)

  if (!currentUser) return <Navigate to="/login" replace />

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export function RequireAdmin() {
  const currentUser = useAuthStore((s) => s.currentUser)
  if (currentUser?.role !== 'Admin') return <Navigate to="/" replace />
  return <Outlet />
}
