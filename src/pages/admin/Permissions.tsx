import { RotateCcw } from 'lucide-react'
import { usePermissionStore } from '@/store/usePermissionStore'
import { useAuditStore } from '@/store/useAuditStore'
import { useAuthStore } from '@/store/useAuthStore'
import { roles, permissionActions } from '@/types/permission'
import { PageHeader } from '@/components/PageHeader'
import { RoleBadge } from '@/components/RoleBadge'

export function AdminPermissions() {
  const currentUser = useAuthStore((s) => s.currentUser)!
  const matrix = usePermissionStore((s) => s.matrix)
  const setPermission = usePermissionStore((s) => s.setPermission)
  const reset = usePermissionStore((s) => s.reset)
  const log = useAuditStore((s) => s.log)

  function handleToggle(role: (typeof roles)[number], action: (typeof permissionActions)[number], value: boolean) {
    setPermission(role, action, value)
    log({
      actorId: currentUser.id,
      action: 'permission_changed',
      targetLabel: `${role} · ${action} set to ${value ? 'allowed' : 'denied'}`,
    })
  }

  return (
    <div>
      <PageHeader
        title="Permission matrix"
        description="Controls the base capability for each role. Admin always has full access; Manager/Employee actions are further scoped to their own department."
        actions={
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw size={14} />
            Reset to defaults
          </button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-xs text-slate-400 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3 font-medium">Role</th>
              {permissionActions.map((action) => (
                <th key={action} className="px-4 py-3 text-center font-medium capitalize">
                  {action}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {roles.map((role) => (
              <tr key={role}>
                <td className="px-4 py-3">
                  <RoleBadge role={role} />
                </td>
                {permissionActions.map((action) => {
                  const isAdmin = role === 'Admin'
                  const checked = isAdmin ? true : matrix[role][action]
                  return (
                    <td key={action} className="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isAdmin}
                        onChange={(e) => handleToggle(role, action, e.target.checked)}
                        className="h-4 w-4 accent-blue-600 disabled:opacity-40"
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
