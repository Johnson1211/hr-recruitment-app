import { Bell, Search, LogOut } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useQuery } from '@tanstack/react-query'
import { api } from '../store/authStore'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const [showNotifications, setShowNotifications] = useState(false)
  const [navSearch, setNavSearch] = useState('')
  const navigate = useNavigate()

  const handleNavSearchSubmit = (e) => {
    e.preventDefault()
    if (!navSearch.trim()) return
    if (user?.role === 'admin') {
      navigate(`/admin/jobs?search=${encodeURIComponent(navSearch.trim())}`)
    } else {
      navigate(`/jobs?search=${encodeURIComponent(navSearch.trim())}`)
    }
  }

  const { data: unreadCount } = useQuery({
    queryKey: ['unread-notifications'],
    queryFn: async () => {
      const res = await api.get('/notifications/unread-count')
      return res.data.count
    },
    refetchInterval: 4000,
  })

  return (
    <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-40">
      <form onSubmit={handleNavSearchSubmit} className="flex items-center gap-4 flex-1 max-w-xl">
        <button type="submit" className="focus:outline-none">
          <Search className="w-5 h-5 text-slate-400 hover:text-primary-500 transition-colors" />
        </button>
        <input
          type="text"
          placeholder="Search jobs..."
          className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-slate-400"
          value={navSearch}
          onChange={(e) => setNavSearch(e.target.value)}
        />
      </form>
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 hover:bg-slate-50 rounded-xl transition-colors"
        >
          <Bell className="w-5 h-5 text-slate-600" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-slate-100">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-sm">
            {user?.name?.charAt(0)}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-slate-900">{user?.name}</p>
            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
          </div>
        </div>
        <button onClick={logout} className="p-2 hover:bg-red-50 rounded-xl transition-colors text-slate-400 hover:text-red-500">
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  )
}
