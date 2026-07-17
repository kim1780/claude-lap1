import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ChevronDown, LogOut, Bell } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useDocumentStore } from '@/store/useDocumentStore'
import { usePermissionStore } from '@/store/usePermissionStore'
import { useUserStore } from '@/store/useUserStore'
import { departments } from '@/mocks/departments'
import { Avatar } from '@/components/Avatar'
import { RoleBadge } from '@/components/RoleBadge'
import { can } from '@/utils/permissions'

export function Topbar() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const login = useAuthStore((s) => s.login)
  const logout = useAuthStore((s) => s.logout)
  const documents = useDocumentStore((s) => s.documents)
  const matrix = usePermissionStore((s) => s.matrix)
  const users = useUserStore((s) => s.users)
  const [query, setQuery] = useState('')
  const detailsRef = useRef<HTMLDetailsElement>(null)

  if (!currentUser) return null

  const pendingCount = documents.filter(
    (d) => d.status === 'pending_review' && can(currentUser, 'approve', matrix, d),
  ).length

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    navigate(`/search?q=${encodeURIComponent(query)}`)
  }

  function switchUser(userId: string) {
    const user = users.find((u) => u.id === userId)
    if (user) login(user)
    detailsRef.current?.removeAttribute('open')
    navigate('/')
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b border-slate-200 bg-white px-4 md:px-6 dark:border-slate-800 dark:bg-slate-900">
      <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
        <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search documents, tags, people..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:bg-slate-900"
        />
      </form>

      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/approvals')}
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          title="Pending approvals"
        >
          <Bell size={18} />
          {pendingCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
              {pendingCount}
            </span>
          )}
        </button>

        <details ref={detailsRef} className="group relative">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
            <Avatar user={currentUser} size="sm" />
            <span className="hidden text-left sm:block">
              <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">{currentUser.name}</span>
              <span className="block text-xs text-slate-400">{departments.find((d) => d.id === currentUser.departmentId)?.name}</span>
            </span>
            <ChevronDown size={16} className="text-slate-400" />
          </summary>

          <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between px-2 py-1.5">
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{currentUser.name}</p>
                <p className="text-xs text-slate-400">{currentUser.email}</p>
              </div>
              <RoleBadge role={currentUser.role} />
            </div>
            <div className="my-2 border-t border-slate-100 dark:border-slate-800" />
            <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Demo: switch identity
            </p>
            <div className="max-h-64 overflow-y-auto">
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => switchUser(u.id)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Avatar user={u} size="sm" />
                  <span className="flex-1 truncate text-slate-700 dark:text-slate-200">{u.name}</span>
                  <span className="text-xs text-slate-400">{u.role}</span>
                </button>
              ))}
            </div>
            <div className="my-2 border-t border-slate-100 dark:border-slate-800" />
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <LogOut size={16} />
              Log out
            </button>
          </div>
        </details>
      </div>
    </header>
  )
}
