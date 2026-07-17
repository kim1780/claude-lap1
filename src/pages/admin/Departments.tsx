import { useState } from 'react'
import { Plus, Pencil, Check, X } from 'lucide-react'
import { useDepartmentStore } from '@/store/useDepartmentStore'
import { useDocumentStore } from '@/store/useDocumentStore'
import { useUserStore } from '@/store/useUserStore'
import { PageHeader } from '@/components/PageHeader'
import { Modal } from '@/components/Modal'

export function AdminDepartments() {
  const departments = useDepartmentStore((s) => s.departments)
  const addDepartment = useDepartmentStore((s) => s.addDepartment)
  const updateDepartment = useDepartmentStore((s) => s.updateDepartment)
  const documents = useDocumentStore((s) => s.documents)
  const users = useUserStore((s) => s.users)

  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')

  function startEdit(id: string, name: string, description: string) {
    setEditingId(id)
    setEditName(name)
    setEditDesc(description)
  }

  function saveEdit() {
    if (!editingId) return
    updateDepartment(editingId, { name: editName.trim(), description: editDesc.trim() })
    setEditingId(null)
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    addDepartment(newName.trim(), newDesc.trim())
    setNewName('')
    setNewDesc('')
    setShowAdd(false)
  }

  return (
    <div>
      <PageHeader
        title="Departments"
        description="Organizational units used for document scoping and permissions."
        actions={
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={16} />
            Add department
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((dept) => {
          const docCount = documents.filter((d) => d.departmentId === dept.id).length
          const userCount = users.filter((u) => u.departmentId === dept.id).length
          const isEditing = editingId === dept.id
          return (
            <div key={dept.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              {isEditing ? (
                <div className="space-y-2">
                  <input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full rounded-lg border border-slate-200 px-2 py-1 text-sm font-medium dark:border-slate-700 dark:bg-slate-800" />
                  <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={2} className="w-full rounded-lg border border-slate-200 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800" />
                  <div className="flex gap-2">
                    <button type="button" onClick={saveEdit} className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2 py-1 text-xs font-medium text-white hover:bg-blue-700">
                      <Check size={13} /> Save
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800">
                      <X size={13} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-1 flex items-start justify-between">
                    <p className="font-medium text-slate-800 dark:text-slate-100">{dept.name}</p>
                    <button type="button" onClick={() => startEdit(dept.id, dept.name, dept.description)} className="text-slate-300 hover:text-slate-500 dark:hover:text-slate-300">
                      <Pencil size={14} />
                    </button>
                  </div>
                  <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">{dept.description}</p>
                  <div className="flex gap-4 text-xs text-slate-400">
                    <span>{docCount} documents</span>
                    <span>{userCount} members</span>
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {showAdd && (
        <Modal title="Add department" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleAdd} className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Name</label>
              <input value={newName} onChange={(e) => setNewName(e.target.value)} required className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Description</label>
              <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows={2} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            </div>
            <button type="submit" className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
              Add department
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}
