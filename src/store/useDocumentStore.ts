import { create } from 'zustand'
import type { DocumentRecord, FileType } from '@/types/document'
import { documents as initialDocuments } from '@/mocks/documents'
import { useAuditStore } from '@/store/useAuditStore'

const delay = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms))

let idCounter = initialDocuments.length

interface UploadInput {
  name: string
  fileType: FileType
  departmentId: string
  tags: string[]
  ownerId: string
  assignedApproverIds: string[]
  fileSizeLabel: string
}

interface DocumentState {
  documents: DocumentRecord[]
  getById: (id: string) => DocumentRecord | undefined
  uploadDocument: (input: UploadInput) => Promise<DocumentRecord>
  submitForReview: (docId: string, actorId: string) => Promise<void>
  approveDocument: (docId: string, actorId: string) => Promise<void>
  rejectDocument: (docId: string, actorId: string, reason: string) => Promise<void>
  addComment: (docId: string, authorId: string, message: string) => Promise<void>
  rollbackVersion: (docId: string, versionNo: number, actorId: string) => Promise<void>
  archiveDocument: (docId: string, actorId: string) => Promise<void>
}

export const useDocumentStore = create<DocumentState>((set, get) => {
  function updateDoc(docId: string, updater: (doc: DocumentRecord) => DocumentRecord) {
    set((state) => ({
      documents: state.documents.map((d) => (d.id === docId ? updater(d) : d)),
    }))
  }

  return {
    documents: initialDocuments,

    getById: (id) => get().documents.find((d) => d.id === id),

    uploadDocument: async (input) => {
      await delay()
      const now = new Date().toISOString()
      idCounter += 1
      const status = input.assignedApproverIds.length > 0 ? 'pending_review' : 'draft'
      const newDoc: DocumentRecord = {
        id: `doc-${idCounter}`,
        name: input.name,
        fileType: input.fileType,
        departmentId: input.departmentId,
        tags: input.tags,
        status,
        ownerId: input.ownerId,
        assignedApproverIds: input.assignedApproverIds,
        currentVersion: 1,
        versions: [{ versionNo: 1, uploadedBy: input.ownerId, uploadedAt: now, changelog: 'Initial upload', fileSizeLabel: input.fileSizeLabel }],
        comments: [],
        createdAt: now,
        updatedAt: now,
      }
      set((state) => ({ documents: [newDoc, ...state.documents] }))
      useAuditStore.getState().log({ actorId: input.ownerId, action: 'uploaded', targetDocumentId: newDoc.id, targetLabel: newDoc.name, departmentId: newDoc.departmentId })
      if (status === 'pending_review') {
        useAuditStore.getState().log({ actorId: input.ownerId, action: 'submitted_for_review', targetDocumentId: newDoc.id, targetLabel: newDoc.name, departmentId: newDoc.departmentId })
      }
      return newDoc
    },

    submitForReview: async (docId, actorId) => {
      await delay()
      const doc = get().getById(docId)
      if (!doc) return
      updateDoc(docId, (d) => ({ ...d, status: 'pending_review', updatedAt: new Date().toISOString() }))
      useAuditStore.getState().log({ actorId, action: 'submitted_for_review', targetDocumentId: doc.id, targetLabel: doc.name, departmentId: doc.departmentId })
    },

    approveDocument: async (docId, actorId) => {
      await delay()
      const doc = get().getById(docId)
      if (!doc) return
      updateDoc(docId, (d) => ({ ...d, status: 'approved', updatedAt: new Date().toISOString() }))
      useAuditStore.getState().log({ actorId, action: 'approved', targetDocumentId: doc.id, targetLabel: doc.name, departmentId: doc.departmentId })
    },

    rejectDocument: async (docId, actorId, reason) => {
      await delay()
      const doc = get().getById(docId)
      if (!doc) return
      const now = new Date().toISOString()
      updateDoc(docId, (d) => ({
        ...d,
        status: 'rejected',
        updatedAt: now,
        comments: [...d.comments, { id: `comment-${d.id}-${d.comments.length + 1}`, authorId: actorId, message: reason, createdAt: now }],
      }))
      useAuditStore.getState().log({ actorId, action: 'rejected', targetDocumentId: doc.id, targetLabel: doc.name, departmentId: doc.departmentId })
    },

    addComment: async (docId, authorId, message) => {
      await delay(200)
      const doc = get().getById(docId)
      if (!doc) return
      const now = new Date().toISOString()
      updateDoc(docId, (d) => ({
        ...d,
        comments: [...d.comments, { id: `comment-${d.id}-${d.comments.length + 1}`, authorId, message, createdAt: now }],
      }))
      useAuditStore.getState().log({ actorId: authorId, action: 'commented', targetDocumentId: doc.id, targetLabel: doc.name, departmentId: doc.departmentId })
    },

    rollbackVersion: async (docId, versionNo, actorId) => {
      await delay()
      const doc = get().getById(docId)
      if (!doc) return
      const target = doc.versions.find((v) => v.versionNo === versionNo)
      if (!target) return
      const now = new Date().toISOString()
      const newVersionNo = doc.versions.length + 1
      updateDoc(docId, (d) => ({
        ...d,
        currentVersion: newVersionNo,
        updatedAt: now,
        versions: [...d.versions, { versionNo: newVersionNo, uploadedBy: actorId, uploadedAt: now, changelog: `Rolled back to version ${versionNo}`, fileSizeLabel: target.fileSizeLabel }],
      }))
      useAuditStore.getState().log({ actorId, action: 'rolled_back', targetDocumentId: doc.id, targetLabel: `${doc.name} → v${versionNo}`, departmentId: doc.departmentId })
    },

    archiveDocument: async (docId, actorId) => {
      await delay()
      const doc = get().getById(docId)
      if (!doc) return
      updateDoc(docId, (d) => ({ ...d, status: 'archived', updatedAt: new Date().toISOString() }))
      useAuditStore.getState().log({ actorId, action: 'archived', targetDocumentId: doc.id, targetLabel: doc.name, departmentId: doc.departmentId })
    },
  }
})
