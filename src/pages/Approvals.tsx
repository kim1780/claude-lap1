import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckSquare, Check, X } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useDocumentStore } from '@/store/useDocumentStore'
import { usePermissionStore } from '@/store/usePermissionStore'
import { departmentName } from '@/mocks/departments'
import { userById } from '@/mocks/users'
import { can } from '@/utils/permissions'
import { PageHeader } from '@/components/PageHeader'
import { FileTypeIcon } from '@/components/FileTypeIcon'
import { EmptyState } from '@/components/EmptyState'
import { Avatar } from '@/components/Avatar'
import { timeAgo } from '@/utils/format'

export function Approvals() {
  const currentUser = useAuthStore((s) => s.currentUser)!
  const documents = useDocumentStore((s) => s.documents)
  const matrix = usePermissionStore((s) => s.matrix)
  const { approveDocument, rejectDocument } = useDocumentStore()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [reason, setReason] = useState('')

  const pending = documents
    .filter((d) => d.status === 'pending_review' && can(currentUser, 'approve', matrix, d))
    .sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime())

  async function handleApprove(docId: string) {
    setBusyId(docId)
    try {
      await approveDocument(docId, currentUser.id)
    } finally {
      setBusyId(null)
    }
  }

  async function handleReject(docId: string) {
    if (!reason.trim()) return
    setBusyId(docId)
    try {
      await rejectDocument(docId, currentUser.id, reason.trim())
      setRejectingId(null)
      setReason('')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <PageHeader title="Approvals" description="Documents waiting on your sign-off." />

      {pending.length === 0 && (
        <EmptyState icon={CheckSquare} title="Nothing pending" description="You're all caught up — new submissions will show up here." />
      )}

      <div className="space-y-3">
        {pending.map((doc) => {
          const owner = userById(doc.ownerId)
          return (
            <div key={doc.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center gap-3">
                <FileTypeIcon type={doc.fileType} size={24} />
                <div className="min-w-0 flex-1">
                  <Link to={`/documents/${doc.id}`} className="font-medium text-slate-800 hover:underline dark:text-slate-100">
                    {doc.name}
                  </Link>
                  <p className="text-xs text-slate-400">
                    {departmentName(doc.departmentId)} · submitted {timeAgo(doc.updatedAt)}
                  </p>
                </div>
                {owner && (
                  <div className="flex items-center gap-1.5">
                    <Avatar user={owner} size="sm" />
                    <span className="text-sm text-slate-500 dark:text-slate-400">{owner.name}</span>
                  </div>
                )}
              </div>

              {rejectingId !== doc.id ? (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === doc.id}
                    onClick={() => handleApprove(doc.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check size={16} />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectingId(doc.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700"
                  >
                    <X size={16} />
                    Reject
                  </button>
                </div>
              ) : (
                <div className="mt-3">
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={2}
                    placeholder="Reason for rejection..."
                    className="mb-2 w-full rounded-lg border border-slate-200 p-2 text-sm focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busyId === doc.id || !reason.trim()}
                      onClick={() => handleReject(doc.id)}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                    >
                      Confirm reject
                    </button>
                    <button type="button" onClick={() => setRejectingId(null)} className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800">
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
