import { useNavigate } from 'react-router-dom'
import { FileStack } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useUserStore } from '@/store/useUserStore'
import { departments } from '@/mocks/departments'
import { Avatar } from '@/components/Avatar'
import { RoleBadge } from '@/components/RoleBadge'
import type { User } from '@/types/user'

export function Login() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const users = useUserStore((s) => s.users)

  function handleSelect(user: User) {
    login(user)
    navigate('/')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="w-full max-w-2xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <FileStack size={24} />
          </span>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">DocuVault</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Enterprise document management — prototype</p>
          <p className="mt-3 max-w-md text-xs text-slate-400">
            This is a frontend prototype with mock data. Pick a demo identity below to explore the app under a
            specific role and department — no password required.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="grid max-h-[28rem] grid-cols-1 gap-1 overflow-y-auto sm:grid-cols-2">
            {users.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => handleSelect(u)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Avatar user={u} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-slate-800 dark:text-slate-100">{u.name}</span>
                  <span className="block truncate text-xs text-slate-400">
                    {departments.find((d) => d.id === u.departmentId)?.name}
                  </span>
                </span>
                <RoleBadge role={u.role} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
