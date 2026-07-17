import { History, RotateCcw } from 'lucide-react'
import type { DocumentVersion } from '@/types/document'
import { userById } from '@/mocks/users'
import { formatDateTime } from '@/utils/format'

export function VersionTimeline({
  versions,
  currentVersion,
  canRollback,
  onRollback,
}: {
  versions: DocumentVersion[]
  currentVersion: number
  canRollback: boolean
  onRollback: (versionNo: number) => void
}) {
  const ordered = [...versions].sort((a, b) => b.versionNo - a.versionNo)

  return (
    <ol className="space-y-4">
      {ordered.map((v) => {
        const uploader = userById(v.uploadedBy)
        const isCurrent = v.versionNo === currentVersion
        return (
          <li key={v.versionNo} className="relative flex gap-3 pl-1">
            <span
              className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                isCurrent ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
              }`}
            >
              <History size={13} />
            </span>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  Version {v.versionNo}
                  {isCurrent && <span className="ml-2 text-xs font-normal text-blue-600 dark:text-blue-400">current</span>}
                </p>
                <span className="text-xs text-slate-400">{v.fileSizeLabel}</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{v.changelog}</p>
              <p className="text-xs text-slate-400">
                {uploader?.name ?? 'Unknown'} · {formatDateTime(v.uploadedAt)}
              </p>
              {!isCurrent && canRollback && (
                <button
                  type="button"
                  onClick={() => onRollback(v.versionNo)}
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  <RotateCcw size={12} />
                  Restore this version
                </button>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
