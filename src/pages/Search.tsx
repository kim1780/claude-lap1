import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useDocumentStore } from '@/store/useDocumentStore'
import { usePermissionStore } from '@/store/usePermissionStore'
import { useDepartmentStore } from '@/store/useDepartmentStore'
import { departmentName } from '@/mocks/departments'
import { userById } from '@/mocks/users'
import { visibleDocuments } from '@/utils/permissions'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { FileTypeIcon } from '@/components/FileTypeIcon'
import { EmptyState } from '@/components/EmptyState'
import { timeAgo } from '@/utils/format'
import type { DocumentStatus } from '@/types/document'

const statusOptions: DocumentStatus[] = ['draft', 'pending_review', 'approved', 'rejected', 'archived']
const dateOptions = [
  { value: '', label: 'Any time' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
]

export function SearchPage() {
  const currentUser = useAuthStore((s) => s.currentUser)!
  const documents = useDocumentStore((s) => s.documents)
  const matrix = usePermissionStore((s) => s.matrix)
  const departments = useDepartmentStore((s) => s.departments)
  const [params, setParams] = useSearchParams()

  const q = params.get('q') ?? ''
  const dept = params.get('dept') ?? ''
  const status = params.get('status') ?? ''
  const days = params.get('days') ?? ''

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    let docs = visibleDocuments(currentUser, matrix, documents)
    if (q.trim()) {
      const needle = q.trim().toLowerCase()
      docs = docs.filter(
        (d) =>
          d.name.toLowerCase().includes(needle) ||
          d.tags.some((t) => t.toLowerCase().includes(needle)) ||
          (userById(d.ownerId)?.name.toLowerCase().includes(needle) ?? false),
      )
    }
    if (dept) docs = docs.filter((d) => d.departmentId === dept)
    if (status) docs = docs.filter((d) => d.status === status)
    if (days) {
      const cutoff = Date.now() - Number(days) * 24 * 60 * 60 * 1000
      docs = docs.filter((d) => new Date(d.updatedAt).getTime() >= cutoff)
    }
    return [...docs].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [currentUser, matrix, documents, q, dept, status, days])

  return (
    <div>
      <PageHeader title="Search" description="Find documents across every department you can access." />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[16rem] flex-1">
          <SearchIcon size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => updateParam('q', e.target.value)}
            placeholder="Search by name, tag, or owner..."
            className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm focus:border-blue-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <select value={dept} onChange={(e) => updateParam('dept', e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => updateParam('status', e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="">All statuses</option>
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ')}
            </option>
          ))}
        </select>
        <select value={days} onChange={(e) => updateParam('days', e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
          {dateOptions.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      <p className="mb-3 text-xs text-slate-400">{results.length} result{results.length === 1 ? '' : 's'}</p>

      {results.length === 0 && <EmptyState icon={SearchIcon} title="No matching documents" description="Try a different keyword or clear a filter." />}

      <div className="space-y-2">
        {results.map((doc) => (
          <Link
            key={doc.id}
            to={`/documents/${doc.id}`}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
          >
            <FileTypeIcon type={doc.fileType} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{doc.name}</p>
              <p className="text-xs text-slate-400">
                {departmentName(doc.departmentId)} · {doc.tags.join(', ') || 'no tags'} · updated {timeAgo(doc.updatedAt)}
              </p>
            </div>
            <StatusBadge status={doc.status} />
          </Link>
        ))}
      </div>
    </div>
  )
}
