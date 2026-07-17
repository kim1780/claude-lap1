import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UploadCloud, ChevronLeft } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useDocumentStore } from '@/store/useDocumentStore'
import { usePermissionStore } from '@/store/usePermissionStore'
import { useDepartmentStore } from '@/store/useDepartmentStore'
import { users, usersInDepartment } from '@/mocks/users'
import { canUploadAtAll } from '@/utils/permissions'
import { PageHeader } from '@/components/PageHeader'
import type { FileType } from '@/types/document'

function inferFileType(fileName: string): FileType {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? ''
  if (ext === 'pdf') return 'pdf'
  if (['doc', 'docx'].includes(ext)) return 'docx'
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'xlsx'
  if (['ppt', 'pptx'].includes(ext)) return 'pptx'
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'image'
  return 'txt'
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function UploadPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)!
  const matrix = usePermissionStore((s) => s.matrix)
  const departments = useDepartmentStore((s) => s.departments)
  const uploadDocument = useDocumentStore((s) => s.uploadDocument)

  const isAdmin = currentUser.role === 'Admin'
  const [departmentId, setDepartmentId] = useState(currentUser.departmentId)
  const [file, setFile] = useState<File | null>(null)
  const [name, setName] = useState('')
  const [fileType, setFileType] = useState<FileType>('pdf')
  const [sizeLabel, setSizeLabel] = useState('120 KB')
  const [tagsInput, setTagsInput] = useState('')
  const [approverIds, setApproverIds] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  const eligibleApprovers = useMemo(
    () => usersInDepartment(departmentId).filter((u) => u.role === 'Manager').concat(users.filter((u) => u.role === 'Admin')),
    [departmentId],
  )

  if (!canUploadAtAll(currentUser, matrix)) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        Your role does not have upload permission. Ask an administrator to update the permission matrix if this is unexpected.
      </div>
    )
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setName(f.name.replace(/\.[^/.]+$/, ''))
    setFileType(inferFileType(f.name))
    setSizeLabel(formatFileSize(f.size))
  }

  function toggleApprover(id: string) {
    setApproverIds((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
      const newDoc = await uploadDocument({
        name: file ? `${name.trim()}${file.name.match(/\.[^/.]+$/)?.[0] ?? ''}` : name.trim(),
        fileType,
        departmentId,
        tags,
        ownerId: currentUser.id,
        assignedApproverIds: approverIds,
        fileSizeLabel: sizeLabel,
      })
      navigate(`/documents/${newDoc.id}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ChevronLeft size={16} />
        Back
      </button>

      <PageHeader title="Upload document" description="Add a new document, tag it, and optionally route it for approval." />

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">File</label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 py-8 text-center hover:border-blue-300 dark:border-slate-700">
            <UploadCloud size={28} className="mb-2 text-slate-300" />
            <span className="text-sm text-slate-500">{file ? file.name : 'Click to choose a file from your computer'}</span>
            {file && <span className="mt-1 text-xs text-slate-400">{sizeLabel}</span>}
            <input type="file" className="hidden" onChange={handleFileChange} />
          </label>
          <p className="mt-1 text-xs text-slate-400">Prototype note: only the file name and size are read — no file content leaves your browser.</p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Document name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="e.g. Q3 Marketing Plan"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Department</label>
            <select
              value={departmentId}
              disabled={!isAdmin}
              onChange={(e) => {
                setDepartmentId(e.target.value)
                setApproverIds([])
              }}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:disabled:bg-slate-800/50"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">File type</label>
            <select
              value={fileType}
              onChange={(e) => setFileType(e.target.value as FileType)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {(['pdf', 'docx', 'xlsx', 'pptx', 'image', 'txt'] as FileType[]).map((t) => (
                <option key={t} value={t}>
                  {t.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Tags</label>
          <input
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="comma, separated, tags"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Route for approval (optional)</label>
          <div className="space-y-1.5 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            {eligibleApprovers.map((u) => (
              <label key={u.id} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={approverIds.includes(u.id)} onChange={() => toggleApprover(u.id)} />
                {u.name} <span className="text-xs text-slate-400">({u.role})</span>
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {approverIds.length > 0 ? 'Document will be submitted directly for review.' : 'Leaving this empty saves the document as a draft.'}
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? 'Uploading…' : approverIds.length > 0 ? 'Upload & submit for review' : 'Save as draft'}
        </button>
      </form>
    </div>
  )
}
