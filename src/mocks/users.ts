import type { User } from '@/types/user'

export const users: User[] = [
  { id: 'u-admin', name: 'Alex Nakamura', email: 'alex.nakamura@corp.example', role: 'Admin', departmentId: 'it', avatarColor: 'bg-indigo-500' },

  { id: 'u-hr-mgr', name: 'Priya Sharma', email: 'priya.sharma@corp.example', role: 'Manager', departmentId: 'hr', avatarColor: 'bg-emerald-500' },
  { id: 'u-hr-emp', name: 'Jordan Lee', email: 'jordan.lee@corp.example', role: 'Employee', departmentId: 'hr', avatarColor: 'bg-emerald-400' },

  { id: 'u-fin-mgr', name: 'Somchai Boonmee', email: 'somchai.boonmee@corp.example', role: 'Manager', departmentId: 'finance', avatarColor: 'bg-amber-500' },
  { id: 'u-fin-emp', name: 'Emma Wilson', email: 'emma.wilson@corp.example', role: 'Employee', departmentId: 'finance', avatarColor: 'bg-amber-400' },

  { id: 'u-it-mgr', name: 'Carlos Ruiz', email: 'carlos.ruiz@corp.example', role: 'Manager', departmentId: 'it', avatarColor: 'bg-blue-500' },
  { id: 'u-it-emp', name: 'Grace Kim', email: 'grace.kim@corp.example', role: 'Employee', departmentId: 'it', avatarColor: 'bg-blue-400' },

  { id: 'u-legal-mgr', name: "Liam O'Connor", email: 'liam.oconnor@corp.example', role: 'Manager', departmentId: 'legal', avatarColor: 'bg-violet-500' },
  { id: 'u-legal-emp', name: 'Nina Petrova', email: 'nina.petrova@corp.example', role: 'Employee', departmentId: 'legal', avatarColor: 'bg-violet-400' },

  { id: 'u-sales-mgr', name: 'Omar Haddad', email: 'omar.haddad@corp.example', role: 'Manager', departmentId: 'sales', avatarColor: 'bg-rose-500' },
  { id: 'u-sales-emp', name: 'Sofia Rossi', email: 'sofia.rossi@corp.example', role: 'Employee', departmentId: 'sales', avatarColor: 'bg-rose-400' },

  { id: 'u-ops-mgr', name: 'Hana Suzuki', email: 'hana.suzuki@corp.example', role: 'Manager', departmentId: 'operations', avatarColor: 'bg-teal-500' },
  { id: 'u-ops-emp', name: 'David Okafor', email: 'david.okafor@corp.example', role: 'Employee', departmentId: 'operations', avatarColor: 'bg-teal-400' },

  { id: 'u-guest', name: 'Wei Zhang', email: 'wei.zhang@partner.example', role: 'Guest', departmentId: 'operations', avatarColor: 'bg-slate-400' },
]

export function userById(id: string): User | undefined {
  return users.find((u) => u.id === id)
}

export function usersInDepartment(departmentId: string): User[] {
  return users.filter((u) => u.departmentId === departmentId)
}
