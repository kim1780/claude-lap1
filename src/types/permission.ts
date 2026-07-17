import type { Role } from './user'

export type PermissionAction = 'view' | 'upload' | 'edit' | 'approve' | 'delete'

export type PermissionMatrix = Record<Role, Record<PermissionAction, boolean>>

export const permissionActions: PermissionAction[] = ['view', 'upload', 'edit', 'approve', 'delete']

export const roles: Role[] = ['Admin', 'Manager', 'Employee', 'Guest']

export const defaultPermissionMatrix: PermissionMatrix = {
  Admin: { view: true, upload: true, edit: true, approve: true, delete: true },
  Manager: { view: true, upload: true, edit: true, approve: true, delete: false },
  Employee: { view: true, upload: true, edit: true, approve: false, delete: false },
  Guest: { view: true, upload: false, edit: false, approve: false, delete: false },
}
