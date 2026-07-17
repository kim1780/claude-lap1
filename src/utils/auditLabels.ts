import type { AuditAction } from '@/types/auditLog'

const labels: Record<AuditAction, string> = {
  uploaded: 'uploaded',
  updated: 'updated',
  submitted_for_review: 'submitted for review',
  approved: 'approved',
  rejected: 'rejected',
  rolled_back: 'rolled back',
  commented: 'commented on',
  archived: 'archived',
  role_changed: 'changed role for',
  permission_changed: 'changed permissions:',
}

export function auditActionLabel(action: AuditAction): string {
  return labels[action]
}
