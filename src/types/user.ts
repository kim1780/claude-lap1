export type Role = 'Admin' | 'Manager' | 'Employee' | 'Guest'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  departmentId: string
  avatarColor: string
}
