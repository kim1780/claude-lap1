import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Download, Send, Check, X, Archive, ChevronLeft, MessageSquare, History, Info } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useDocumentStore } from '@/store/useDocumentStore'
import { usePermissionStore } from '@/store/usePermissionStore'
import { departmentName } from '@/mocks/departments'
import { userById } from '@/mocks/users'
import { can } from '@/utils/permissions'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { FileTypeIcon } from '@/components/FileTypeIcon'
import { Avatar } from '@/components/Avatar'
import { EmptyState } from '@/components/EmptyState'
import { VersionTimeline } from '@/components/VersionTimeline'
import { formatDateTime, timeAgo } from '@/utils/format'

type Tab = 'overview' | 'versions' | 'comments'

export function DocumentDetail() {
  const { id } = useParams<{ id: string }>()
  const currentUser = useAuthStore((s) => s.currentUser)!
  const documents = useDocumentStore((s) => s.documents)
  const matrix = usePermissionStore((s) => s.matrix)
  const { submitForReview, approveDocument, rejectDocument, addComment, rollbackVersion, archiveDocument } = useDocumentStore()

  const [tab, setTab] = useState<Tab>('overview')
  const [rejecting, setRejecting] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [commentText, setCommentText] = useState('')
  const [busy, setBusy] = useState(false)

  const doc = documents.find((d) => d.id === id)

  if (!doc || !can(currentUser, 'view', matrix, doc)) {
    return (
      <EmptyState icon={Info} title="Document not found or not accessible" description="It may have been removed, or you may not have permission to view it." />
    )
  }

  const owner = userById(doc.ownerId)
  const canEdit = can(currentUser, 'edit', matrix, doc)
  const canApprove = can(currentUser, 'approve', matrix, doc)
  const canDelete = can(currentUser, 'delete', matrix, doc)
  const isOwner = doc.ownerId === currentUser.id

  async function run(fn: () => Promise<void>) {
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
    }
  }

  function handleDownload() {
    const content = [
      `Mock file export — DocuVault prototype`,
      `Name: ${doc!.name}`,
      `Department: ${departmentName(doc!.departmentId)}`,
      `Status: ${doc!.status}`,
      `Version: ${doc!.currentVersion}`,
      `Owner: ${owner?.name ?? 'Unknown'}`,
      `Updated: ${formatDateTime(doc!.updatedAt)}`,
      ``,
      `This prototype has no real file storage — this text file stands in for the actual document.`,
    ].join('\n')
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${doc!.name}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const tabs: { id: Tab; label: string; icon: typeof Info }[] = [
    { id: 'overview', label: 'Overview', icon: Info },
    { id: 'versions', label: `Versions (${doc.versions.length})`, icon: History },
    { id: 'comments', label: `Comments (${doc.comments.length})`, icon: MessageSquare },
  ]

  return (
    <div>
      <Link to="/documents" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
        <ChevronLeft size={16} />
        Back to documents
      </Link>

      <PageHeader
        title={doc.name}
        description={`${departmentName(doc.departmentId)} · v${doc.currentVersion}`}
        actions={
          <>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download size={16} />
              Download
            </button>
            {doc.status === 'draft' && isOwner && (
              <button
                type="button"
                disabled={busy}
                onClick={() => run(() => submitForReview(doc.id, currentUser.id))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Send size={16} />
                Submit for review
              </button>
            )}
            {doc.status === 'approved' && canDelete && (
              <button
                type="button"
                disabled={busy}
                onClick={() => run(() => archiveDocument(doc.id, currentUser.id))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Archive size={16} />
                Archive
              </button>
            )}
          </>
        }
      />

      {doc.status === 'pending_review' && canApprove && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/40 dark:bg-amber-900/10">
          <p className="mb-3 text-sm font-medium text-amber-900 dark:text-amber-300">This document is waiting for your approval.</p>
          {!rejecting ? (
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => run(() => approveDocument(doc.id, currentUser.id))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check size={16} />
                Approve
              </button>
              <button
                type="button"
                onClick={() => setRejecting(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700"
              >
                <X size={16} />
                Reject
              </button>
            </div>
          ) : (
            <div>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Explain why this document is being rejected..."
                rows={2}
                className="mb-2 w-full rounded-lg border border-amber-300 bg-white p-2 text-sm focus:outline-none dark:border-amber-800 dark:bg-slate-900"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy || !rejectReason.trim()}
                  onClick={() =>
                    run(async () => {
                      await rejectDocument(doc.id, currentUser.id, rejectReason.trim())
                      setRejecting(false)
                      setRejectReason('')
                    })
                  }
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  Confirm reject
                </button>
                <button type="button" onClick={() => setRejecting(false)} className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-white/60">
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-1 border-b border-slate-200 dark:border-slate-800">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium ${
                  tab === t.id
                    ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <t.icon size={14} />
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'overview' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex flex-col items-center justify-center rounded-lg bg-slate-50 py-12 dark:bg-slate-800/50">
                <FileTypeIcon type={doc.fileType} size={56} />
                <p className="mt-3 text-sm text-slate-400">Preview unavailable in this prototype — file content isn't stored.</p>
              </div>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-slate-400">Status</dt>
                  <dd className="mt-1">
                    <StatusBadge status={doc.status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">File type</dt>
                  <dd className="mt-1 font-medium text-slate-700 uppercase dark:text-slate-200">{doc.fileType}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Created</dt>
                  <dd className="mt-1 font-medium text-slate-700 dark:text-slate-200">{formatDateTime(doc.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Last updated</dt>
                  <dd className="mt-1 font-medium text-slate-700 dark:text-slate-200">{formatDateTime(doc.updatedAt)}</dd>
                </div>
              </dl>
            </div>
          )}

          {tab === 'versions' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <VersionTimeline
                versions={doc.versions}
                currentVersion={doc.currentVersion}
                canRollback={canEdit}
                onRollback={(versionNo) => run(() => rollbackVersion(doc.id, versionNo, currentUser.id))}
              />
            </div>
          )}

          {tab === 'comments' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 space-y-4">
                {doc.comments.length === 0 && <p className="text-sm text-slate-400">No comments yet.</p>}
                {doc.comments.map((c) => {
                  const author = userById(c.authorId)
                  return (
                    <div key={c.id} className="flex gap-2.5">
                      {author && <Avatar user={author} size="sm" />}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">
                          <span className="font-medium text-slate-800 dark:text-slate-100">{author?.name ?? 'Unknown'}</span>{' '}
                          <span className="text-xs text-slate-400">{timeAgo(c.createdAt)}</span>
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-300">{c.message}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
              {currentUser.role !== 'Guest' && (
                <div className="flex gap-2">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    type="button"
                    disabled={!commentText.trim() || busy}
                    onClick={() =>
                      run(async () => {
                        await addComment(doc.id, currentUser.id, commentText.trim())
                        setCommentText('')
                      })
                    }
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    Post
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Details</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-slate-400">Owner</p>
                {owner && (
                  <div className="mt-1 flex items-center gap-2">
                    <Avatar user={owner} size="sm" />
                    <span className="font-medium text-slate-700 dark:text-slate-200">{owner.name}</span>
                  </div>
                )}
              </div>
              <div>
                <p className="text-slate-400">Department</p>
                <p className="mt-1 font-medium text-slate-700 dark:text-slate-200">{departmentName(doc.departmentId)}</p>
              </div>
              <div>
                <p className="text-slate-400">Approvers</p>
                <p className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                  {doc.assignedApproverIds.length > 0
                    ? doc.assignedApproverIds.map((aid) => userById(aid)?.name).filter(Boolean).join(', ')
                    : 'Any department manager'}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Tags</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {doc.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
