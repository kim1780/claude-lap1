import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ScrollText } from 'lucide-react'
import { useAuditStore } from '@/store/useAuditStore'
import { useUserStore } from '@/store/useUserStore'
import { departments, departmentName } from '@/mocks/departments'
import { PageHeader } from '@/components/PageHeader'
import { Avatar } from '@/components/Avatar'
import { EmptyState } from '@/components/EmptyState'
import { formatDateTime } from '@/utils/format'
import { auditActionLabel } from '@/utils/auditLabels'
import type { AuditAction } from '@/types/auditLog'

const actionOptions: AuditAction[] = [
  'uploaded',
  'updated',
  'submitted_for_review',
  'approved',
  'rejected',
  'rolled_back',
  'commented',
  'archived',
  'role_changed',
  'permission_changed',
]

export function AdminAuditLog() {
  const entries = useAuditStore((s) => s.entries)
  const users = useUserStore((s) => s.users)
  const [params, setParams] = useSearchParams()

  const actorFilter = params.get('actor') ?? ''
  const actionFilter = params.get('action') ?? ''
  const deptFilter = params.get('dept') ?? ''

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    let list = [...entries].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    if (actorFilter) list = list.filter((e) => e.actorId === actorFilter)
    if (actionFilter) list = list.filter((e) => e.action === actionFilter)
    if (deptFilter) list = list.filter((e) => e.departmentId === deptFilter)
    return list
  }, [entries, actorFilter, actionFilter, deptFilter])

  return (
    <div>
      <PageHeader title="Audit log" description="Every recorded action across the workspace, for compliance review." />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select value={actorFilter} onChange={(e) => updateParam('actor', e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="">All users</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <select value={actionFilter} onChange={(e) => updateParam('action', e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="">All actions</option>
          {actionOptions.map((a) => (
            <option key={a} value={a}>
              {auditActionLabel(a)}
            </option>
          ))}
        </select>
        <select value={deptFilter} onChange={(e) => updateParam('dept', e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 && <EmptyState icon={ScrollText} title="No matching activity" description="Try clearing a filter." />}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-xs text-slate-400 dark:border-slate-800">
            <tr>
              <th className="px-4 py-2.5 font-medium">Actor</th>
              <th className="px-4 py-2.5 font-medium">Action</th>
              <th className="px-4 py-2.5 font-medium">Department</th>
              <th className="px-4 py-2.5 font-medium">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((entry) => {
              const actor = users.find((u) => u.id === entry.actorId)
              return (
                <tr key={entry.id}>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      {actor && <Avatar user={actor} size="sm" />}
                      <span className="font-medium text-slate-700 dark:text-slate-200">{actor?.name ?? 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">
                    {auditActionLabel(entry.action)} <span className="text-slate-400">{entry.targetLabel}</span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{entry.departmentId ? departmentName(entry.departmentId) : '—'}</td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{formatDateTime(entry.timestamp)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
