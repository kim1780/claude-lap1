import { useAuthStore } from '@/store/useAuthStore'
import { useUserStore } from '@/store/useUserStore'
import { useDepartmentStore } from '@/store/useDepartmentStore'
import { departmentName } from '@/mocks/departments'
import { roles } from '@/types/permission'
import { Avatar } from '@/components/Avatar'
import { RoleBadge } from '@/components/RoleBadge'
import { PageHeader } from '@/components/PageHeader'
import type { Role } from '@/types/user'

export function AdminUsers() {
  const currentUser = useAuthStore((s) => s.currentUser)!
  const users = useUserStore((s) => s.users)
  const updateUser = useUserStore((s) => s.updateUser)
  const departments = useDepartmentStore((s) => s.departments)

  return (
    <div>
      <PageHeader title="Users" description="Manage roles and department assignment for every account." />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-xs text-slate-400 dark:border-slate-800">
            <tr>
              <th className="px-4 py-2.5 font-medium">User</th>
              <th className="px-4 py-2.5 font-medium">Role</th>
              <th className="px-4 py-2.5 font-medium">Department</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {users.map((u) => {
              const isSelf = u.id === currentUser.id
              return (
                <tr key={u.id}>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar user={u} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-700 dark:text-slate-200">
                          {u.name} {isSelf && <span className="text-xs font-normal text-slate-400">(you)</span>}
                        </p>
                        <p className="truncate text-xs text-slate-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    {isSelf ? (
                      <RoleBadge role={u.role} />
                    ) : (
                      <select
                        value={u.role}
                        onChange={(e) => updateUser(u.id, { role: e.target.value as Role }, currentUser.id)}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
                      >
                        {roles.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <select
                      value={u.departmentId}
                      onChange={(e) => updateUser(u.id, { departmentId: e.target.value }, currentUser.id)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                    <span className="sr-only">{departmentName(u.departmentId)}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
