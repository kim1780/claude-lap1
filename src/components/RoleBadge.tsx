import clsx from 'clsx'
import type { Role } from '@/types/user'

const config: Record<Role, string> = {
  Admin: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
  Manager: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Employee: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Guest: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
}

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span className={clsx('inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium', config[role])}>
      {role}
    </span>
  )
}
