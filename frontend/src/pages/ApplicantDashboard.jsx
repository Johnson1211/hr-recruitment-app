import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore, api } from '../store/authStore'
import { Link } from 'react-router-dom'
import {
  Briefcase, FileText, Bell, TrendingUp, Clock, CheckCircle,
  AlertCircle, ArrowRight, Sparkles, User, Settings, Calendar, ExternalLink
} from 'lucide-react'

export default function ApplicantDashboard() {
  const { user } = useAuthStore()
  const [toast, setToast] = useState(null)
  const [prevUnreadCount, setPrevUnreadCount] = useState(null)

  const { data: applications, isLoading: isAppsLoading } = useQuery({
    queryKey: ['my-applications'],
    queryFn: async () => {
      const res = await api.get('/applications/my-applications')
      return res.data
    },
    refetchInterval: 4000,
  })

  const { data: notifications } = useQuery({
    queryKey: ['my-notifications'],
    queryFn: async () => {
      const res = await api.get('/notifications')
      return res.data
    },
    refetchInterval: 4000,
  })

  useEffect(() => {
    if (!notifications) return
    const unread = notifications.filter(n => !n.read_status)
    const currentCount = unread.length
    
    if (prevUnreadCount !== null && currentCount > prevUnreadCount) {
      const latestNotif = unread[0]
      if (latestNotif) {
        setToast({
          title: latestNotif.title,
          message: latestNotif.message
        })
        setTimeout(() => setToast(null), 5000)
      }
    }
    setPrevUnreadCount(currentCount)
  }, [notifications, prevUnreadCount])

  const apps = applications || []
  const notifs = notifications || []

  const statusSteps = [
    { key: 'applied', label: 'Applied', icon: FileText, color: 'text-blue-500 bg-blue-50 border-blue-200' },
    { key: 'under_review', label: 'Reviewing', icon: Clock, color: 'text-amber-500 bg-amber-50 border-amber-200' },
    { key: 'shortlisted', label: 'Shortlist', icon: Sparkles, color: 'text-violet-500 bg-violet-50 border-violet-200' },
    { key: 'interview_scheduled', label: 'Interview', icon: Calendar, color: 'text-orange-500 bg-orange-50 border-orange-200' },
    { key: 'hired', label: 'Hired', icon: CheckCircle, color: 'text-emerald-500 bg-emerald-50 border-emerald-200' },
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Premium Welcome Header Card */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-emerald-500/20">
        <div className="relative z-10 max-w-2xl">
          <span className="bg-white/20 text-white text-xs font-semibold px-3.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-sm">
            Applicant Space
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mt-3 sm:mt-4 tracking-tight">
            Welcome back, {user?.name || 'Candidate'}! 🚀
          </h1>
          <p className="text-emerald-50/90 mt-2 text-sm md:text-base leading-relaxed font-light">
            Your career search is in full progress. Track your ongoing submissions, review notifications from hiring teams, and secure your next milestone.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/jobs"
              className="bg-white text-emerald-600 hover:bg-emerald-50 active:scale-95 transition-all font-semibold text-sm px-6 py-3 rounded-xl shadow-md flex items-center gap-2"
            >
              Explore Job Openings <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/profile"
              className="bg-white/10 hover:bg-white/25 border border-white/20 text-white active:scale-95 transition-all font-semibold text-sm px-6 py-3 rounded-xl backdrop-blur-sm flex items-center gap-2"
            >
              <User className="w-4 h-4" /> Update Profile
            </Link>
          </div>
        </div>
        <div className="absolute right-[-20px] bottom-[-20px] opacity-10 pointer-events-none">
          <Briefcase className="w-80 h-80" />
        </div>
      </div>

      {/* Lively Stats Blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="dashboard-card p-6 border-l-4 border-l-blue-500 hover:shadow-lg hover:shadow-blue-500/5 hover:-translate-y-0.5 transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-semibold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full uppercase">Submitted</span>
          </div>
          <h3 className="text-3xl font-extrabold text-slate-900">{apps.length}</h3>
          <p className="text-slate-500 text-sm font-medium mt-1">Total Applications</p>
        </div>

        <div className="dashboard-card p-6 border-l-4 border-l-amber-500 hover:shadow-lg hover:shadow-amber-500/5 hover:-translate-y-0.5 transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-semibold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full uppercase">Reviewing</span>
          </div>
          <h3 className="text-3xl font-extrabold text-slate-900">
            {apps.filter(a => ['applied', 'under_review', 'shortlisted'].includes(a.status)).length}
          </h3>
          <p className="text-slate-500 text-sm font-medium mt-1">Active / Pending</p>
        </div>

        <div className="dashboard-card p-6 border-l-4 border-l-emerald-500 hover:shadow-lg hover:shadow-emerald-500/5 hover:-translate-y-0.5 transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-semibold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full uppercase">Offers</span>
          </div>
          <h3 className="text-3xl font-extrabold text-slate-900">{apps.filter(a => a.status === 'hired').length}</h3>
          <p className="text-slate-500 text-sm font-medium mt-1">Offers Received</p>
        </div>

        <div className="dashboard-card p-6 border-l-4 border-l-violet-500 hover:shadow-lg hover:shadow-violet-500/5 hover:-translate-y-0.5 transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-violet-50 text-violet-500 rounded-xl flex items-center justify-center">
              <Bell className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-semibold text-violet-500 bg-violet-50 px-2 py-0.5 rounded-full uppercase">Alerts</span>
          </div>
          <h3 className="text-3xl font-extrabold text-slate-900">{notifs.filter(n => !n.read_status).length}</h3>
          <p className="text-slate-500 text-sm font-medium mt-1">New Notifications</p>
        </div>
      </div>

      {/* Main Track & Notifications layout split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Application Tracker list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="dashboard-card p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Application Tracker</h3>
                <p className="text-xs text-slate-500 mt-0.5">Realtime stage tracing for your submitted applications</p>
              </div>
              <Link to="/my-applications" className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {apps.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl">
                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h4 className="text-base font-bold text-slate-900 mb-1">No applications yet</h4>
                <p className="text-slate-500 text-sm mb-5">Start applying to get hired.</p>
                <Link to="/jobs" className="btn-primary inline-flex">
                  <Briefcase className="w-4 h-4" />
                  Browse Jobs
                </Link>
              </div>
            ) : (
              <div className="space-y-8">
                {apps.slice(0, 3).map((app) => {
                  const currentStepIndex = statusSteps.findIndex(s => s.key === app.status)
                  return (
                    <div key={app.id} className="border border-slate-100 rounded-2xl p-6 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                      <div className="flex items-start justify-between mb-6">
                        <div>
                          <h4 className="font-bold text-slate-950 text-base">{app.job?.title}</h4>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">{app.job?.department} &middot; {app.job?.location}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          app.status === 'hired' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                          app.status === 'rejected' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                          app.status === 'shortlisted' ? 'bg-violet-50 text-violet-600 border border-violet-100' :
                          'bg-blue-50 text-blue-600 border border-blue-100'
                        }`}>
                          {app.status?.replace(/_/g, ' ')}
                        </span>
                      </div>

                      {/* Timeline steps */}
                      <div className="flex items-center gap-1.5 w-full pt-2 overflow-x-auto scrollbar-hide">
                        {statusSteps.map((step, i) => {
                          const StepIcon = step.icon
                          const isActive = i <= currentStepIndex
                          const isCurrent = i === currentStepIndex
                          return (
                            <div key={step.key} className="flex items-center flex-1 min-w-[70px] last:flex-none">
                              <div className="flex flex-col items-center flex-1">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                                  isActive
                                    ? isCurrent
                                      ? 'bg-emerald-500 border-emerald-600 text-white shadow-md shadow-emerald-500/20 scale-110 animate-pulse-slow'
                                      : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                    : 'bg-white border-slate-200 text-slate-400'
                                }`}>
                                  <StepIcon className="w-4 h-4" />
                                </div>
                                <span className={`text-[10px] mt-2 font-semibold ${
                                  isActive ? 'text-slate-800' : 'text-slate-400'
                                }`}>
                                  {step.label}
                                </span>
                              </div>
                              {i < statusSteps.length - 1 && (
                                <div className={`h-0.5 flex-1 mx-1.5 ${
                                  i < currentStepIndex ? 'bg-emerald-500' : 'bg-slate-200'
                                }`} />
                              )}
                            </div>
                          )
                        })}
                      </div>

                      {/* Scheduled Interviews Invite lookalike Card */}
                      {app.interview && (
                        <div className="mt-5 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl flex gap-3 items-start animate-slide-up">
                          <div className="w-10 h-10 rounded-lg bg-blue-500 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-blue-900">Upcoming Interview Scheduled</p>
                            <p className="text-xs text-blue-700 font-semibold mt-1">
                              {app.interview.scheduled_date} at {app.interview.scheduled_time} ({app.interview.duration_minutes || 60} mins)
                            </p>
                            <p className="text-xs text-blue-600 font-medium mt-0.5 capitalize">
                              Mode: {app.interview.mode?.replace('_', ' ')}
                            </p>
                            {app.interview.location_or_link && (
                              <a
                                href={app.interview.location_or_link.startsWith('http') ? app.interview.location_or_link : '#'}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-blue-500 hover:text-blue-700 font-semibold mt-2 inline-flex items-center gap-1.5 underline"
                              >
                                Join Video Call / View Details <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Timelined Notifications Section */}
        <div className="space-y-6">
          <div className="dashboard-card p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">Alerts & Notifications</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Updates on applications and activity</p>
              </div>
              <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full uppercase">
                {notifs.filter(n => !n.read_status).length} new
              </span>
            </div>

            <div className="space-y-4 flex-1 overflow-y-auto max-h-[400px] pr-1">
              {notifs.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <p className="text-sm">No notifications found.</p>
                </div>
              ) : (
                notifs.slice(0, 6).map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3.5 rounded-xl border transition-all duration-300 ${
                      notif.read_status
                        ? 'bg-white border-slate-100 hover:border-slate-200'
                        : 'bg-emerald-50/40 border-emerald-100 hover:border-emerald-200'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-start gap-2.5">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                          notif.read_status ? 'bg-slate-300' : 'bg-emerald-500 animate-pulse'
                        }`} />
                        <div>
                          <p className={`text-xs font-bold ${notif.read_status ? 'text-slate-700' : 'text-slate-950'}`}>
                            {notif.title}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{notif.message}</p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2.5 text-[9px] text-slate-400 font-semibold text-right">
                      {new Date(notif.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification Popup */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-slate-900 border border-slate-800 text-white rounded-2xl p-4 shadow-2xl flex gap-3 items-start animate-slide-up">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
            <Bell className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-100">{toast.title}</h4>
            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{toast.message}</p>
          </div>
        </div>
      )}
    </div>
  )
}
