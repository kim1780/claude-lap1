import { Link } from 'react-router-dom'
import { FileStack, Clock, CheckSquare, FolderOpen } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useDocumentStore } from '@/store/useDocumentStore'
import { useAuditStore } from '@/store/useAuditStore'
import { usePermissionStore } from '@/store/usePermissionStore'
import { useDepartmentStore } from '@/store/useDepartmentStore'
import { departmentName } from '@/mocks/departments'
import { userById } from '@/mocks/users'
import { can, visibleDocuments } from '@/utils/permissions'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { FileTypeIcon } from '@/components/FileTypeIcon'
import { timeAgo } from '@/utils/format'
import { auditActionLabel } from '@/utils/auditLabels'

export function Dashboard() {
  const currentUser = useAuthStore((s) => s.currentUser)!
  const documents = useDocumentStore((s) => s.documents)
  const entries = useAuditStore((s) => s.entries)
  const matrix = usePermissionStore((s) => s.matrix)
  const departments = useDepartmentStore((s) => s.departments)

  const myDocs = visibleDocuments(currentUser, matrix, documents)
  const pendingApprovals = documents.filter((d) => d.status === 'pending_review' && can(currentUser, 'approve', matrix, d))
  const recentlyUpdated = myDocs.filter((d) => Date.now() - new Date(d.updatedAt).getTime() < 7 * 24 * 60 * 60 * 1000)

  const myActivity = [...entries]
    .filter((e) => currentUser.role === 'Admin' || e.actorId === currentUser.id || e.departmentId === currentUser.departmentId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 8)

  const recentDocs = [...myDocs].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 6)

  const stats = [
    { label: 'Visible documents', value: myDocs.length, icon: FileStack, color: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400' },
    { label: 'Pending my approval', value: pendingApprovals.length, icon: CheckSquare, color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400' },
    { label: 'Updated this week', value: recentlyUpdated.length, icon: Clock, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400' },
    { label: 'Departments', value: departments.length, icon: FolderOpen, color: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400' },
  ]

  return (
    <div>
      <PageHeader title={`Welcome back, ${currentUser.name.split(' ')[0]}`} description="Here's what's happening across your document workspace." />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <span className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg ${stat.color}`}>
              <stat.icon size={18} />
            </span>
            <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{stat.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Recently updated</h2>
            <Link to="/documents" className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400">
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentDocs.length === 0 && <p className="py-6 text-center text-sm text-slate-400">No documents visible yet.</p>}
            {recentDocs.map((doc) => (
              <Link key={doc.id} to={`/documents/${doc.id}`} className="flex items-center gap-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <FileTypeIcon type={doc.fileType} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-slate-700 dark:text-slate-200">{doc.name}</span>
                  <span className="block text-xs text-slate-400">
                    {departmentName(doc.departmentId)} · updated {timeAgo(doc.updatedAt)}
                  </span>
                </span>
                <StatusBadge status={doc.status} />
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Recent activity</h2>
          <div className="space-y-3">
            {myActivity.length === 0 && <p className="py-6 text-center text-sm text-slate-400">No activity yet.</p>}
            {myActivity.map((entry) => {
              const actor = userById(entry.actorId)
              return (
                <div key={entry.id} className="text-sm">
                  <p className="text-slate-700 dark:text-slate-200">
                    <span className="font-medium">{actor?.name ?? 'Someone'}</span> {auditActionLabel(entry.action)}{' '}
                    <span className="font-medium">{entry.targetLabel}</span>
                  </p>
                  <p className="text-xs text-slate-400">{timeAgo(entry.timestamp)}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Browse by department</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {departments.map((dept) => {
            const count = documents.filter((d) => d.departmentId === dept.id).length
            return (
              <Link
                key={dept.id}
                to={`/documents?dept=${dept.id}`}
                className="rounded-xl border border-slate-200 bg-white p-3 hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800 dark:hover:bg-blue-500/5"
              >
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{dept.name}</p>
                <p className="text-xs text-slate-400">{count} documents</p>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
