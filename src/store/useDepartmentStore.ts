import { create } from 'zustand'
import type { Department } from '@/types/department'
import { departments as initialDepartments } from '@/mocks/departments'

interface DepartmentState {
  departments: Department[]
  addDepartment: (name: string, description: string) => void
  updateDepartment: (id: string, changes: Partial<Pick<Department, 'name' | 'description'>>) => void
}

let counter = initialDepartments.length

export const useDepartmentStore = create<DepartmentState>((set) => ({
  departments: initialDepartments,
  addDepartment: (name, description) => {
    counter += 1
    const dept: Department = { id: `dept-${counter}`, name, description }
    set((state) => ({ departments: [...state.departments, dept] }))
  },
  updateDepartment: (id, changes) =>
    set((state) => ({
      departments: state.departments.map((d) => (d.id === id ? { ...d, ...changes } : d)),
    })),
}))
