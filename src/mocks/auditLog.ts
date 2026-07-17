import type { AuditLogEntry } from '@/types/auditLog'

function iso(daysAgo: number, hour = 9): string {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

export const auditLog: AuditLogEntry[] = [
  { id: 'audit-1', actorId: 'u-hr-emp', action: 'uploaded', targetDocumentId: 'doc-1', targetLabel: 'Employee Handbook 2026.pdf', departmentId: 'hr', timestamp: iso(40) },
  { id: 'audit-2', actorId: 'u-hr-mgr', action: 'approved', targetDocumentId: 'doc-1', targetLabel: 'Employee Handbook 2026.pdf', departmentId: 'hr', timestamp: iso(14) },
  { id: 'audit-3', actorId: 'u-fin-emp', action: 'uploaded', targetDocumentId: 'doc-5', targetLabel: 'FY26 Annual Budget.xlsx', departmentId: 'finance', timestamp: iso(50) },
  { id: 'audit-4', actorId: 'u-fin-mgr', action: 'approved', targetDocumentId: 'doc-5', targetLabel: 'FY26 Annual Budget.xlsx', departmentId: 'finance', timestamp: iso(20) },
  { id: 'audit-5', actorId: 'u-fin-emp', action: 'submitted_for_review', targetDocumentId: 'doc-7', targetLabel: 'Expense Policy Update.docx', departmentId: 'finance', timestamp: iso(10) },
  { id: 'audit-6', actorId: 'u-fin-mgr', action: 'rejected', targetDocumentId: 'doc-7', targetLabel: 'Expense Policy Update.docx', departmentId: 'finance', timestamp: iso(8) },
  { id: 'audit-7', actorId: 'u-it-emp', action: 'uploaded', targetDocumentId: 'doc-9', targetLabel: 'Network Security Standard.pdf', departmentId: 'it', timestamp: iso(60) },
  { id: 'audit-8', actorId: 'u-it-mgr', action: 'approved', targetDocumentId: 'doc-9', targetLabel: 'Network Security Standard.pdf', departmentId: 'it', timestamp: iso(30) },
  { id: 'audit-9', actorId: 'u-it-mgr', action: 'updated', targetDocumentId: 'doc-10', targetLabel: 'Disaster Recovery Runbook.docx', departmentId: 'it', timestamp: iso(1) },
  { id: 'audit-10', actorId: 'u-legal-mgr', action: 'approved', targetDocumentId: 'doc-13', targetLabel: 'Master Services Agreement Template.docx', departmentId: 'legal', timestamp: iso(55) },
  { id: 'audit-11', actorId: 'u-legal-mgr', action: 'rejected', targetDocumentId: 'doc-16', targetLabel: 'Litigation Hold Notice Draft.pdf', departmentId: 'legal', timestamp: iso(11) },
  { id: 'audit-12', actorId: 'u-sales-emp', action: 'uploaded', targetDocumentId: 'doc-17', targetLabel: 'Enterprise Pricing Proposal.pptx', departmentId: 'sales', timestamp: iso(18) },
  { id: 'audit-13', actorId: 'u-sales-mgr', action: 'approved', targetDocumentId: 'doc-17', targetLabel: 'Enterprise Pricing Proposal.pptx', departmentId: 'sales', timestamp: iso(9) },
  { id: 'audit-14', actorId: 'u-sales-mgr', action: 'archived', targetDocumentId: 'doc-20', targetLabel: 'Competitor Landscape - Archive.pptx', departmentId: 'sales', timestamp: iso(250) },
  { id: 'audit-15', actorId: 'u-ops-emp', action: 'uploaded', targetDocumentId: 'doc-21', targetLabel: 'Warehouse Safety SOP.pdf', departmentId: 'operations', timestamp: iso(80) },
  { id: 'audit-16', actorId: 'u-ops-mgr', action: 'approved', targetDocumentId: 'doc-21', targetLabel: 'Warehouse Safety SOP.pdf', departmentId: 'operations', timestamp: iso(40) },
  { id: 'audit-17', actorId: 'u-ops-mgr', action: 'submitted_for_review', targetDocumentId: 'doc-22', targetLabel: 'Logistics Vendor Contract Renewal.docx', departmentId: 'operations', timestamp: iso(2) },
  { id: 'audit-18', actorId: 'u-admin', action: 'role_changed', targetLabel: 'Wei Zhang set to Guest role', timestamp: iso(35) },
  { id: 'audit-19', actorId: 'u-admin', action: 'permission_changed', targetLabel: 'Employee delete permission disabled company-wide', timestamp: iso(22) },
  { id: 'audit-20', actorId: 'u-hr-mgr', action: 'commented', targetDocumentId: 'doc-1', targetLabel: 'Employee Handbook 2026.pdf', departmentId: 'hr', timestamp: iso(14) },
  { id: 'audit-21', actorId: 'u-legal-mgr', action: 'commented', targetDocumentId: 'doc-16', targetLabel: 'Litigation Hold Notice Draft.pdf', departmentId: 'legal', timestamp: iso(11) },
  { id: 'audit-22', actorId: 'u-it-emp', action: 'updated', targetDocumentId: 'doc-12', targetLabel: 'Onboarding - Dev Environment Setup.pdf', departmentId: 'it', timestamp: iso(15) },
]
