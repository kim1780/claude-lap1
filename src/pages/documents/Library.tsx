import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { List, LayoutGrid, Upload, FolderOpen } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useDocumentStore } from '@/store/useDocumentStore'
import { usePermissionStore } from '@/store/usePermissionStore'
import { useDepartmentStore } from '@/store/useDepartmentStore'
import { departmentName } from '@/mocks/departments'
import { userById } from '@/mocks/users'
import { visibleDocuments, canUploadAtAll } from '@/utils/permissions'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { FileTypeIcon } from '@/components/FileTypeIcon'
import { EmptyState } from '@/components/EmptyState'
import { timeAgo } from '@/utils/format'
import type { DocumentStatus, FileType } from '@/types/document'

const statusOptions: DocumentStatus[] = ['draft', 'pending_review', 'approved', 'rejected', 'archived']
const fileTypeOptions: FileType[] = ['pdf', 'docx', 'xlsx', 'pptx', 'image', 'txt']

export function Library() {
  const currentUser = useAuthStore((s) => s.currentUser)!
  const documents = useDocumentStore((s) => s.documents)
  const matrix = usePermissionStore((s) => s.matrix)
  const departments = useDepartmentStore((s) => s.departments)
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<'list' | 'grid'>('list')

  const deptFilter = params.get('dept') ?? ''
  const statusFilter = params.get('status') ?? ''
  const typeFilter = params.get('type') ?? ''

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    let docs = visibleDocuments(currentUser, matrix, documents)
    if (deptFilter) docs = docs.filter((d) => d.departmentId === deptFilter)
    if (statusFilter) docs = docs.filter((d) => d.status === statusFilter)
    if (typeFilter) docs = docs.filter((d) => d.fileType === typeFilter)
    return [...docs].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [currentUser, matrix, documents, deptFilter, statusFilter, typeFilter])

  const canUpload = canUploadAtAll(currentUser, matrix)

  return (
    <div>
      <PageHeader
        title="Documents"
        description={deptFilter ? `Browsing ${departmentName(deptFilter)}` : 'All documents visible to you'}
        actions={
          canUpload ? (
            <Link
              to="/documents/upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Upload size={16} />
              Upload
            </Link>
          ) : undefined
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select
          value={deptFilter}
          onChange={(e) => updateParam('dept', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => updateParam('status', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="">All statuses</option>
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ')}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => updateParam('type', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="">All file types</option>
          {fileTypeOptions.map((t) => (
            <option key={t} value={t}>
              {t.toUpperCase()}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-1 rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setView('list')}
            className={`rounded-md p-1.5 ${view === 'list' ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100' : 'text-slate-400'}`}
          >
            <List size={16} />
          </button>
          <button
            type="button"
            onClick={() => setView('grid')}
            className={`rounded-md p-1.5 ${view === 'grid' ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100' : 'text-slate-400'}`}
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>

      {filtered.length === 0 && (
        <EmptyState icon={FolderOpen} title="No documents match these filters" description="Try clearing a filter or check a different department." />
      )}

      {filtered.length > 0 && view === 'list' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs text-slate-400 dark:border-slate-800">
              <tr>
                <th className="px-4 py-2.5 font-medium">Name</th>
                <th className="px-4 py-2.5 font-medium">Department</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Owner</th>
                <th className="px-4 py-2.5 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-2.5">
                    <Link to={`/documents/${doc.id}`} className="flex items-center gap-2.5">
                      <FileTypeIcon type={doc.fileType} size={18} />
                      <span className="font-medium text-slate-700 dark:text-slate-200">{doc.name}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{departmentName(doc.departmentId)}</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={doc.status} />
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{userById(doc.ownerId)?.name ?? 'Unknown'}</td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{timeAgo(doc.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length > 0 && view === 'grid' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((doc) => (
            <Link
              key={doc.id}
              to={`/documents/${doc.id}`}
              className="rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
            >
              <div className="mb-3 flex items-start justify-between">
                <FileTypeIcon type={doc.fileType} size={28} />
                <StatusBadge status={doc.status} />
              </div>
              <p className="mb-1 truncate text-sm font-medium text-slate-800 dark:text-slate-100">{doc.name}</p>
              <p className="text-xs text-slate-400">{departmentName(doc.departmentId)}</p>
              <p className="mt-2 text-xs text-slate-400">Updated {timeAgo(doc.updatedAt)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
