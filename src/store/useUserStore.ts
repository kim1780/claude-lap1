import { create } from 'zustand'
import type { User, Role } from '@/types/user'
import { users as initialUsers } from '@/mocks/users'
import { useAuditStore } from '@/store/useAuditStore'
import { useAuthStore } from '@/store/useAuthStore'

interface UserState {
  users: User[]
  updateUser: (userId: string, changes: { role?: Role; departmentId?: string }, actorId: string) => void
}

export const useUserStore = create<UserState>((set) => ({
  users: initialUsers,
  updateUser: (userId, changes, actorId) => {
    set((state) => ({
      users: state.users.map((u) => (u.id === userId ? { ...u, ...changes } : u)),
    }))
    const target = initialUsers.find((u) => u.id === userId)
    useAuditStore.getState().log({ actorId, action: 'role_changed', targetLabel: `${target?.name ?? 'A user'} updated` })
    // keep the current session in sync if the edited user is the active demo identity
    const current = useAuthStore.getState().currentUser
    if (current?.id === userId) {
      useAuthStore.setState({ currentUser: { ...current, ...changes } })
    }
  },
}))
