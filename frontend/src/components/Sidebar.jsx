import { NavLink, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import {
  LayoutDashboard, Briefcase, Users, Calendar, Settings,
  FileText, Bell, UserCircle, BarChart3, Shield, X
} from 'lucide-react'

const applicantLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/jobs', icon: Briefcase, label: 'Browse Jobs' },
  { to: '/my-applications', icon: FileText, label: 'My Applications' },
  { to: '/profile', icon: UserCircle, label: 'Profile' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
]

const adminLinks = [
  { to: '/admin', icon: BarChart3, label: 'Dashboard' },
  { to: '/admin/jobs', icon: Briefcase, label: 'Job Management' },
  { to: '/admin/applications', icon: FileText, label: 'Applications' },
  { to: '/admin/interviews', icon: Calendar, label: 'Interviews' },
  { to: '/admin/users', icon: Users, label: 'User Management' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
]

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuthStore()
  const location = useLocation()
  const isAdmin = user?.role === 'admin'
  const links = isAdmin ? adminLinks : applicantLinks

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-slate-900 text-white z-50 flex flex-col sidebar-3d transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg">WorkNest</h1>
                <p className="text-xs text-slate-400">HR Management</p>
              </div>
            </div>
            {/* Close Button for Mobile */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 md:hidden transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon
              const isActive = location.pathname === link.to || location.pathname.startsWith(link.to + '/')
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => onClose?.()}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-primary-500/20 text-primary-400 font-medium'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>
        <div className="mt-auto p-6 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="font-medium text-sm text-slate-100 truncate">{user?.name}</p>
              <div className="flex items-center gap-1">
                {isAdmin && <Shield className="w-3 h-3 text-primary-400 shrink-0" />}
                <p className="text-xs text-slate-400 capitalize truncate">{user?.adminProfile?.permission_level || 'Applicant'}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
