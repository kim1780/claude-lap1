import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppLayout, RequireAdmin } from '@/layouts/AppLayout'
import { Login } from '@/pages/Login'
import { Dashboard } from '@/pages/Dashboard'
import { Library } from '@/pages/documents/Library'
import { DocumentDetail } from '@/pages/documents/DocumentDetail'
import { UploadPage } from '@/pages/documents/Upload'
import { Approvals } from '@/pages/Approvals'
import { SearchPage } from '@/pages/Search'
import { AdminUsers } from '@/pages/admin/Users'
import { AdminDepartments } from '@/pages/admin/Departments'
import { AdminPermissions } from '@/pages/admin/Permissions'
import { AdminAuditLog } from '@/pages/admin/AuditLog'
import { NotFound } from '@/pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/documents" element={<Library />} />
          <Route path="/documents/upload" element={<UploadPage />} />
          <Route path="/documents/:id" element={<DocumentDetail />} />
          <Route path="/approvals" element={<Approvals />} />
          <Route path="/search" element={<SearchPage />} />

          <Route element={<RequireAdmin />}>
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/departments" element={<AdminDepartments />} />
            <Route path="/admin/permissions" element={<AdminPermissions />} />
            <Route path="/admin/audit-log" element={<AdminAuditLog />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
