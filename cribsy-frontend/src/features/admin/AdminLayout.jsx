<<<<<<< HEAD
// OWNER: Member 6 - Lynn. Temporary layout - the owner replaces this with a sidebar layout.
import { Link, Outlet } from 'react-router-dom'

function AdminLayout() {
  return (
    <div className="min-h-screen">
      <div className="border-b border-slate-200 bg-white px-4 py-3 text-sm">
        <Link to="/" className="text-emerald-700 underline">Back to site</Link>
      </div>
      <Outlet />
    </div>
  )
=======
import { LayoutDashboard, Users, Building2 } from 'lucide-react'
import DashboardLayout from '../../components/shared/DashboardLayout'

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/properties', label: 'Properties', icon: Building2 },
]

function AdminLayout() {
  return <DashboardLayout title="Administrator" links={links} />
>>>>>>> 37e1eabc769c4978f1fe1ae9d881592b0ecbc313
}

export default AdminLayout
