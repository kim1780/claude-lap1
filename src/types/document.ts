export type DocumentStatus = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'archived'

export type FileType = 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'image' | 'txt'

export interface DocumentVersion {
  versionNo: number
  uploadedBy: string
  uploadedAt: string
  changelog: string
  fileSizeLabel: string
}

export interface DocumentComment {
  id: string
  authorId: string
  message: string
  createdAt: string
}

export interface DocumentRecord {
  id: string
  name: string
  fileType: FileType
  departmentId: string
  tags: string[]
  status: DocumentStatus
  ownerId: string
  assignedApproverIds: string[]
  currentVersion: number
  versions: DocumentVersion[]
  comments: DocumentComment[]
  createdAt: string
  updatedAt: string
}
