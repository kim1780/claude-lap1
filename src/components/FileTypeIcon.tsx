import { FileText, FileSpreadsheet, FileImage, Presentation, File as FileIcon, type LucideIcon } from 'lucide-react'
import type { FileType } from '@/types/document'

const iconMap: Record<FileType, { icon: LucideIcon; className: string }> = {
  pdf: { icon: FileText, className: 'text-rose-500' },
  docx: { icon: FileText, className: 'text-blue-500' },
  xlsx: { icon: FileSpreadsheet, className: 'text-emerald-500' },
  pptx: { icon: Presentation, className: 'text-orange-500' },
  image: { icon: FileImage, className: 'text-violet-500' },
  txt: { icon: FileIcon, className: 'text-slate-500' },
}

export function FileTypeIcon({ type, size = 20 }: { type: FileType; size?: number }) {
  const { icon: Icon, className } = iconMap[type]
  return <Icon size={size} className={className} strokeWidth={1.75} />
}
