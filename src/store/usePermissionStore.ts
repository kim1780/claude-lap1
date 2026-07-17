import { create } from 'zustand'
import type { PermissionMatrix, PermissionAction } from '@/types/permission'
import { defaultPermissionMatrix } from '@/types/permission'
import type { Role } from '@/types/user'

interface PermissionState {
  matrix: PermissionMatrix
  setPermission: (role: Role, action: PermissionAction, value: boolean) => void
  reset: () => void
}

function clone(matrix: PermissionMatrix): PermissionMatrix {
  return JSON.parse(JSON.stringify(matrix))
}

export const usePermissionStore = create<PermissionState>((set) => ({
  matrix: clone(defaultPermissionMatrix),
  setPermission: (role, action, value) =>
    set((state) => ({
      matrix: { ...state.matrix, [role]: { ...state.matrix[role], [action]: value } },
    })),
  reset: () => set({ matrix: clone(defaultPermissionMatrix) }),
}))
