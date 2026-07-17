import { NavLink } from 'react-router-dom'
import clsx from 'clsx'
import { LayoutDashboard, FolderOpen, CheckSquare, Search, ShieldCheck, Building2, KeyRound, ScrollText, FileStack } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/documents', label: 'Documents', icon: FolderOpen },
  { to: '/approvals', label: 'Approvals', icon: CheckSquare },
  { to: '/search', label: 'Search', icon: Search },
]

const adminItems = [
  { to: '/admin/users', label: 'Users', icon: ShieldCheck },
  { to: '/admin/departments', label: 'Departments', icon: Building2 },
  { to: '/admin/permissions', label: 'Permissions', icon: KeyRound },
  { to: '/admin/audit-log', label: 'Audit Log', icon: ScrollText },
]

function linkClasses(isActive: boolean) {
  return clsx(
    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
  )
}

export function Sidebar() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const isAdmin = currentUser?.role === 'Admin'

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white px-3 py-4 md:flex dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6 flex items-center gap-2 px-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
          <FileStack size={18} />
        </span>
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">DocuVault</span>
      </div>

      <nav className="flex flex-col gap-1">
        <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Workspace</p>
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => linkClasses(isActive)}>
            <item.icon size={18} strokeWidth={1.75} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {isAdmin && (
        <nav className="mt-6 flex flex-col gap-1">
          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Administration</p>
          {adminItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => linkClasses(isActive)}>
              <item.icon size={18} strokeWidth={1.75} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </aside>
  )
}
