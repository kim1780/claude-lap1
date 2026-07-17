import { Link } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'

export function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-center dark:bg-slate-950">
      <FileQuestion size={40} className="text-slate-300 dark:text-slate-600" />
      <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">Page not found</p>
      <Link to="/" className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">
        Back to dashboard
      </Link>
    </div>
  )
}
