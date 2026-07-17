import type { DocumentRecord, DocumentStatus, FileType, DocumentVersion, DocumentComment } from '@/types/document'

function iso(daysAgo: number, hour = 9): string {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

let versionCounter = 0
function version(daysAgo: number, uploadedBy: string, changelog: string, sizeKb: number): DocumentVersion {
  versionCounter += 1
  return {
    versionNo: versionCounter,
    uploadedBy,
    uploadedAt: iso(daysAgo),
    changelog,
    fileSizeLabel: sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
  }
}

function versions(entries: [number, string, string, number][]): DocumentVersion[] {
  versionCounter = 0
  return entries.map(([d, u, c, s]) => version(d, u, c, s))
}

let commentCounter = 0
function comment(authorId: string, message: string, daysAgo: number): DocumentComment {
  commentCounter += 1
  return { id: `comment-${commentCounter}`, authorId, message, createdAt: iso(daysAgo) }
}

interface DocInput {
  id: string
  name: string
  fileType: FileType
  departmentId: string
  tags: string[]
  status: DocumentStatus
  ownerId: string
  assignedApproverIds: string[]
  versions: DocumentVersion[]
  comments?: DocumentComment[]
  createdDaysAgo: number
  updatedDaysAgo: number
}

function doc(input: DocInput): DocumentRecord {
  return {
    id: input.id,
    name: input.name,
    fileType: input.fileType,
    departmentId: input.departmentId,
    tags: input.tags,
    status: input.status,
    ownerId: input.ownerId,
    assignedApproverIds: input.assignedApproverIds,
    currentVersion: input.versions.length,
    versions: input.versions,
    comments: input.comments ?? [],
    createdAt: iso(input.createdDaysAgo),
    updatedAt: iso(input.updatedDaysAgo),
  }
}

export const documents: DocumentRecord[] = [
  // HR
  doc({
    id: 'doc-1', name: 'Employee Handbook 2026.pdf', fileType: 'pdf', departmentId: 'hr',
    tags: ['policy', 'onboarding'], status: 'approved', ownerId: 'u-hr-emp', assignedApproverIds: ['u-hr-mgr'],
    versions: versions([[40, 'u-hr-emp', 'Initial draft', 820], [28, 'u-hr-emp', 'Added remote-work policy section', 860], [14, 'u-hr-mgr', 'Approved and finalized wording', 862]]),
    comments: [comment('u-hr-mgr', 'Looks good, approved for company-wide rollout.', 14)],
    createdDaysAgo: 40, updatedDaysAgo: 14,
  }),
  doc({
    id: 'doc-2', name: 'Q3 Hiring Plan.xlsx', fileType: 'xlsx', departmentId: 'hr',
    tags: ['headcount', 'planning'], status: 'pending_review', ownerId: 'u-hr-emp', assignedApproverIds: ['u-hr-mgr'],
    versions: versions([[6, 'u-hr-emp', 'Initial headcount projections', 140], [2, 'u-hr-emp', 'Updated with finance-approved budget', 148]]),
    createdDaysAgo: 6, updatedDaysAgo: 2,
  }),
  doc({
    id: 'doc-3', name: 'Employment Contract Template.docx', fileType: 'docx', departmentId: 'hr',
    tags: ['legal', 'template'], status: 'draft', ownerId: 'u-hr-mgr', assignedApproverIds: [],
    versions: versions([[3, 'u-hr-mgr', 'Draft for legal review', 95]]),
    createdDaysAgo: 3, updatedDaysAgo: 3,
  }),
  doc({
    id: 'doc-4', name: 'Exit Interview Notes - Archive.pdf', fileType: 'pdf', departmentId: 'hr',
    tags: ['offboarding'], status: 'archived', ownerId: 'u-hr-mgr', assignedApproverIds: ['u-hr-mgr'],
    versions: versions([[200, 'u-hr-mgr', 'Archived after retention review', 300]]),
    createdDaysAgo: 400, updatedDaysAgo: 200,
  }),

  // Finance
  doc({
    id: 'doc-5', name: 'FY26 Annual Budget.xlsx', fileType: 'xlsx', departmentId: 'finance',
    tags: ['budget', 'fy26'], status: 'approved', ownerId: 'u-fin-emp', assignedApproverIds: ['u-fin-mgr'],
    versions: versions([[50, 'u-fin-emp', 'Initial budget draft', 210], [35, 'u-fin-emp', 'Revised after department input', 225], [20, 'u-fin-mgr', 'Approved final version', 226]]),
    comments: [comment('u-fin-mgr', 'Approved — matches board guidance.', 20)],
    createdDaysAgo: 50, updatedDaysAgo: 20,
  }),
  doc({
    id: 'doc-6', name: 'Vendor Invoice Batch - July.pdf', fileType: 'pdf', departmentId: 'finance',
    tags: ['invoices', 'ap'], status: 'pending_review', ownerId: 'u-fin-emp', assignedApproverIds: ['u-fin-mgr'],
    versions: versions([[1, 'u-fin-emp', 'Batch submitted for approval', 512]]),
    createdDaysAgo: 1, updatedDaysAgo: 1,
  }),
  doc({
    id: 'doc-7', name: 'Expense Policy Update.docx', fileType: 'docx', departmentId: 'finance',
    tags: ['policy'], status: 'rejected', ownerId: 'u-fin-emp', assignedApproverIds: ['u-fin-mgr'],
    versions: versions([[10, 'u-fin-emp', 'Proposed new mileage rates', 88]]),
    comments: [comment('u-fin-mgr', 'Numbers don’t match the latest IRS guidance, please revise.', 8)],
    createdDaysAgo: 10, updatedDaysAgo: 8,
  }),
  doc({
    id: 'doc-8', name: 'Q2 Financial Report.pdf', fileType: 'pdf', departmentId: 'finance',
    tags: ['report', 'quarterly'], status: 'approved', ownerId: 'u-fin-mgr', assignedApproverIds: ['u-fin-mgr'],
    versions: versions([[25, 'u-fin-mgr', 'Final Q2 report', 640]]),
    createdDaysAgo: 25, updatedDaysAgo: 25,
  }),

  // IT
  doc({
    id: 'doc-9', name: 'Network Security Standard.pdf', fileType: 'pdf', departmentId: 'it',
    tags: ['security', 'standard'], status: 'approved', ownerId: 'u-it-emp', assignedApproverIds: ['u-it-mgr'],
    versions: versions([[60, 'u-it-emp', 'Initial standard', 300], [45, 'u-it-emp', 'Added VPN requirements', 310], [30, 'u-it-mgr', 'Approved', 312]]),
    createdDaysAgo: 60, updatedDaysAgo: 30,
  }),
  doc({
    id: 'doc-10', name: 'Disaster Recovery Runbook.docx', fileType: 'docx', departmentId: 'it',
    tags: ['dr', 'runbook'], status: 'pending_review', ownerId: 'u-it-mgr', assignedApproverIds: ['u-admin'],
    versions: versions([[5, 'u-it-mgr', 'Updated failover steps', 175], [1, 'u-it-mgr', 'Added new datacenter contacts', 178]]),
    createdDaysAgo: 5, updatedDaysAgo: 1,
  }),
  doc({
    id: 'doc-11', name: 'SaaS Vendor Access List.xlsx', fileType: 'xlsx', departmentId: 'it',
    tags: ['access', 'audit'], status: 'draft', ownerId: 'u-it-emp', assignedApproverIds: [],
    versions: versions([[2, 'u-it-emp', 'Compiling current access list', 60]]),
    createdDaysAgo: 2, updatedDaysAgo: 2,
  }),
  doc({
    id: 'doc-12', name: 'Onboarding - Dev Environment Setup.pdf', fileType: 'pdf', departmentId: 'it',
    tags: ['onboarding', 'dev'], status: 'approved', ownerId: 'u-it-mgr', assignedApproverIds: ['u-it-mgr'],
    versions: versions([[90, 'u-it-mgr', 'Initial guide', 220], [15, 'u-it-emp', 'Updated for new build tooling', 235]]),
    createdDaysAgo: 90, updatedDaysAgo: 15,
  }),

  // Legal
  doc({
    id: 'doc-13', name: 'Master Services Agreement Template.docx', fileType: 'docx', departmentId: 'legal',
    tags: ['contract', 'template'], status: 'approved', ownerId: 'u-legal-emp', assignedApproverIds: ['u-legal-mgr'],
    versions: versions([[70, 'u-legal-emp', 'Initial template', 130], [55, 'u-legal-mgr', 'Legal-approved standard terms', 132]]),
    createdDaysAgo: 70, updatedDaysAgo: 55,
  }),
  doc({
    id: 'doc-14', name: 'GDPR Compliance Checklist.pdf', fileType: 'pdf', departmentId: 'legal',
    tags: ['compliance', 'privacy'], status: 'pending_review', ownerId: 'u-legal-emp', assignedApproverIds: ['u-legal-mgr'],
    versions: versions([[4, 'u-legal-emp', 'Annual review update', 98]]),
    createdDaysAgo: 4, updatedDaysAgo: 4,
  }),
  doc({
    id: 'doc-15', name: 'NDA - Standard Form.docx', fileType: 'docx', departmentId: 'legal',
    tags: ['nda', 'template'], status: 'approved', ownerId: 'u-legal-mgr', assignedApproverIds: ['u-legal-mgr'],
    versions: versions([[120, 'u-legal-mgr', 'Standard NDA form', 45]]),
    createdDaysAgo: 120, updatedDaysAgo: 120,
  }),
  doc({
    id: 'doc-16', name: 'Litigation Hold Notice Draft.pdf', fileType: 'pdf', departmentId: 'legal',
    tags: ['litigation'], status: 'rejected', ownerId: 'u-legal-emp', assignedApproverIds: ['u-legal-mgr'],
    versions: versions([[12, 'u-legal-emp', 'Draft notice', 70]]),
    comments: [comment('u-legal-mgr', 'Needs outside counsel sign-off before this goes out.', 11)],
    createdDaysAgo: 12, updatedDaysAgo: 11,
  }),

  // Sales
  doc({
    id: 'doc-17', name: 'Enterprise Pricing Proposal.pptx', fileType: 'pptx', departmentId: 'sales',
    tags: ['proposal', 'pricing'], status: 'approved', ownerId: 'u-sales-emp', assignedApproverIds: ['u-sales-mgr'],
    versions: versions([[18, 'u-sales-emp', 'Initial deck', 4200], [9, 'u-sales-mgr', 'Approved with updated tiering', 4350]]),
    createdDaysAgo: 18, updatedDaysAgo: 9,
  }),
  doc({
    id: 'doc-18', name: 'Client Onboarding Checklist.pdf', fileType: 'pdf', departmentId: 'sales',
    tags: ['onboarding', 'client'], status: 'pending_review', ownerId: 'u-sales-emp', assignedApproverIds: ['u-sales-mgr'],
    versions: versions([[3, 'u-sales-emp', 'Updated for new CRM steps', 66]]),
    createdDaysAgo: 3, updatedDaysAgo: 3,
  }),
  doc({
    id: 'doc-19', name: 'Regional Sales Forecast.xlsx', fileType: 'xlsx', departmentId: 'sales',
    tags: ['forecast'], status: 'draft', ownerId: 'u-sales-mgr', assignedApproverIds: [],
    versions: versions([[1, 'u-sales-mgr', 'Working draft for review', 155]]),
    createdDaysAgo: 1, updatedDaysAgo: 1,
  }),
  doc({
    id: 'doc-20', name: 'Competitor Landscape - Archive.pptx', fileType: 'pptx', departmentId: 'sales',
    tags: ['research'], status: 'archived', ownerId: 'u-sales-mgr', assignedApproverIds: ['u-sales-mgr'],
    versions: versions([[250, 'u-sales-mgr', 'Superseded by new research', 3100]]),
    createdDaysAgo: 300, updatedDaysAgo: 250,
  }),

  // Operations
  doc({
    id: 'doc-21', name: 'Warehouse Safety SOP.pdf', fileType: 'pdf', departmentId: 'operations',
    tags: ['sop', 'safety'], status: 'approved', ownerId: 'u-ops-emp', assignedApproverIds: ['u-ops-mgr'],
    versions: versions([[80, 'u-ops-emp', 'Initial SOP', 190], [40, 'u-ops-mgr', 'Approved after safety audit', 195]]),
    createdDaysAgo: 80, updatedDaysAgo: 40,
  }),
  doc({
    id: 'doc-22', name: 'Logistics Vendor Contract Renewal.docx', fileType: 'docx', departmentId: 'operations',
    tags: ['vendor', 'contract'], status: 'pending_review', ownerId: 'u-ops-mgr', assignedApproverIds: ['u-admin'],
    versions: versions([[2, 'u-ops-mgr', 'Renewal terms drafted', 112]]),
    createdDaysAgo: 2, updatedDaysAgo: 2,
  }),
  doc({
    id: 'doc-23', name: 'Fleet Maintenance Log.xlsx', fileType: 'xlsx', departmentId: 'operations',
    tags: ['maintenance'], status: 'draft', ownerId: 'u-ops-emp', assignedApproverIds: [],
    versions: versions([[0, 'u-ops-emp', 'Monthly log started', 40]]),
    createdDaysAgo: 0, updatedDaysAgo: 0,
  }),
  doc({
    id: 'doc-24', name: 'Facilities Access Policy.pdf', fileType: 'pdf', departmentId: 'operations',
    tags: ['policy', 'access'], status: 'approved', ownerId: 'u-ops-mgr', assignedApproverIds: ['u-ops-mgr'],
    versions: versions([[150, 'u-ops-mgr', 'Initial policy', 140], [60, 'u-ops-mgr', 'Updated badge procedures', 145]]),
    createdDaysAgo: 150, updatedDaysAgo: 60,
  }),
]
