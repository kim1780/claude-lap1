import type { Department } from '@/types/department'

export const departments: Department[] = [
  { id: 'hr', name: 'Human Resources', description: 'Policies, contracts, and employee records' },
  { id: 'finance', name: 'Finance', description: 'Budgets, invoices, and financial reports' },
  { id: 'it', name: 'IT', description: 'Infrastructure, security, and technical documentation' },
  { id: 'legal', name: 'Legal', description: 'Contracts, compliance, and regulatory filings' },
  { id: 'sales', name: 'Sales', description: 'Proposals, contracts, and client documentation' },
  { id: 'operations', name: 'Operations', description: 'SOPs, logistics, and vendor management' },
]

export function departmentName(id: string): string {
  return departments.find((d) => d.id === id)?.name ?? 'Unknown'
}
