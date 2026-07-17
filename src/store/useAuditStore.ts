import { create } from 'zustand'
import type { AuditLogEntry } from '@/types/auditLog'
import { auditLog as initialAuditLog } from '@/mocks/auditLog'

interface AuditState {
  entries: AuditLogEntry[]
  log: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void
}

let counter = initialAuditLog.length

export const useAuditStore = create<AuditState>((set) => ({
  entries: initialAuditLog,
  log: (entry) => {
    counter += 1
    const newEntry: AuditLogEntry = { ...entry, id: `audit-${counter}`, timestamp: new Date().toISOString() }
    set((state) => ({ entries: [newEntry, ...state.entries] }))
  },
}))
