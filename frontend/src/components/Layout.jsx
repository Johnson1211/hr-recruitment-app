import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

export default function Layout() {
  const { user } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) return
    if (user.role === 'admin' && !location.pathname.startsWith('/admin') && location.pathname !== '/notifications') {
      navigate('/admin')
    } else if (user.role === 'applicant' && location.pathname.startsWith('/admin')) {
      navigate('/dashboard')
    }
  }, [user, location.pathname])

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
