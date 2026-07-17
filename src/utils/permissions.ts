import type { User } from '@/types/user'
import type { DocumentRecord } from '@/types/document'
import type { PermissionAction, PermissionMatrix } from '@/types/permission'

/**
 * Central permission check. Admin always passes. Otherwise the role must have
 * the base capability in the matrix, and department/ownership scoping applies
 * per action so Managers/Employees only act within their own department.
 */
export function can(user: User, action: PermissionAction, matrix: PermissionMatrix, doc?: DocumentRecord): boolean {
  if (user.role === 'Admin') return true

  if (!matrix[user.role][action]) return false

  if (!doc) return true

  const sameDepartment = doc.departmentId === user.departmentId

  if (action === 'view') {
    if (sameDepartment) return true
    // Cross-department visibility is limited to already-approved documents.
    return doc.status === 'approved'
  }

  if (!sameDepartment) return false

  if (action === 'approve') {
    // If specific approvers were assigned, only they may act. Otherwise any
    // in-department user with approve capability (checked above) can.
    if (doc.assignedApproverIds.length > 0) return doc.assignedApproverIds.includes(user.id)
    return true
  }

  if (action === 'edit' || action === 'delete') {
    return doc.ownerId === user.id || user.role === 'Manager'
  }

  return true
}

export function canUploadAtAll(user: User, matrix: PermissionMatrix): boolean {
  return user.role === 'Admin' || matrix[user.role].upload
}

export function visibleDocuments(user: User, matrix: PermissionMatrix, docs: DocumentRecord[]): DocumentRecord[] {
  return docs.filter((d) => can(user, 'view', matrix, d))
}
