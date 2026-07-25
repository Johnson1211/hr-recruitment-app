import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuthStore } from '../store/authStore'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

export default function Layout() {
  const { user } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  useEffect(() => {
    if (!user) return
    if (user.role === 'admin' && !location.pathname.startsWith('/admin') && location.pathname !== '/notifications') {
      navigate('/admin')
    } else if (user.role === 'applicant' && location.pathname.startsWith('/admin')) {
      navigate('/dashboard')
    }
  }, [user, location.pathname])

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col ml-0 md:ml-64 min-w-0 transition-all duration-300">
        <Navbar onMenuClick={() => setIsMobileSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
