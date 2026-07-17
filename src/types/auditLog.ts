export type AuditAction =
  | 'uploaded'
  | 'updated'
  | 'submitted_for_review'
  | 'approved'
  | 'rejected'
  | 'rolled_back'
  | 'commented'
  | 'archived'
  | 'role_changed'
  | 'permission_changed'

export interface AuditLogEntry {
  id: string
  actorId: string
  action: AuditAction
  targetDocumentId?: string
  targetLabel: string
  departmentId?: string
  timestamp: string
}
