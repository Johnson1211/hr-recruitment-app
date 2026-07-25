import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../store/authStore'
import {
  Briefcase, Users, FileText, Calendar, TrendingUp, TrendingDown,
  ArrowRight, Clock, CheckCircle, XCircle, UserCheck, AlertCircle
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts'
import ApplicationPreviewModal from '../components/ApplicationPreviewModal'

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

export default function AdminDashboard() {
  const [previewApp, setPreviewApp] = useState(null)

  const { data: analytics, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const res = await api.get('/admin/dashboard')
      return res.data
    },
    staleTime: 10000,
    refetchInterval: 20000,
  })

  if (isLoading && !analytics) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin w-10 h-10 border-3 border-primary-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (isError && !analytics) {
    return (
      <div className="dashboard-card p-8 text-center my-10 max-w-lg mx-auto">
        <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="text-slate-800 font-bold mb-1">Failed to load dashboard data</p>
        <p className="text-sm text-slate-500 mb-4">{error?.response?.data?.message || error?.message || 'Error connecting to database'}</p>
        <button onClick={() => refetch()} className="btn-primary mx-auto">
          Retry Loading
        </button>
      </div>
    )
  }

  const overview = analytics?.overview || {}
  const statusData = (analytics?.statusBreakdown || []).map(s => ({
    name: s.status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    value: parseInt(s.count),
    color: COLORS[['applied', 'under_review', 'shortlisted', 'interview_scheduled', 'interview_completed', 'hired', 'rejected'].indexOf(s.status) % COLORS.length]
  }))

  const monthlyData = (analytics?.monthlyTrend || []).map(m => ({
    month: m.month?.slice(5) || '',
    applications: parseInt(m.count)
  }))

  const deptData = (analytics?.departmentStats || []).map(d => ({
    name: d.department,
    applications: parseInt(d.total_apps)
  }))

  const kpiCards = [
    { title: 'Active Jobs', value: overview.activeJobs || 0, icon: Briefcase, trend: '+12%', trendUp: true, color: 'blue' },
    { title: 'Total Applications', value: overview.totalApplications || 0, icon: FileText, trend: '+28%', trendUp: true, color: 'violet' },
    { title: 'Interviews', value: overview.interviewsScheduled || 0, icon: Calendar, trend: '-5%', trendUp: false, color: 'amber' },
    { title: 'Hired', value: overview.hired || 0, icon: UserCheck, trend: '+3', trendUp: true, color: 'emerald' },
    { title: 'Total Users', value: overview.totalUsers || 0, icon: Users, trend: '+15%', trendUp: true, color: 'sky' },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">Welcome back! Here's what's happening today.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6">
        {kpiCards.map((card, i) => {
          const Icon = card.icon
          const colorClasses = {
            blue: 'bg-blue-50 text-blue-500',
            violet: 'bg-violet-50 text-violet-500',
            amber: 'bg-amber-50 text-amber-500',
            emerald: 'bg-emerald-50 text-emerald-500',
            sky: 'bg-sky-50 text-sky-500',
          }
          return (
            <div key={i} className="dashboard-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${colorClasses[card.color]} rounded-xl flex items-center justify-center`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={`flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-lg ${
                  card.trendUp ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'
                }`}>
                  {card.trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {card.trend}
                </span>
              </div>
              <h3 className="text-3xl font-bold text-slate-900">{card.value}</h3>
              <p className="text-slate-500 text-sm mt-1">{card.title}</p>
            </div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Application Status Distribution */}
        <div className="dashboard-card p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Application Status</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 mt-4">
            {statusData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-slate-500">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Applications */}
        <div className="dashboard-card p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Applications Over Time</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="applications" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorApps)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Department Stats & Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Department Breakdown */}
        <div className="dashboard-card p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Applications by Department</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} stroke="#94a3b8" width={100} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="applications" fill="#3b82f6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="dashboard-card p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Applications</h3>
          <div className="space-y-3">
            {(analytics?.recentApplications || []).slice(0, 5).map((app) => (
              <div 
                key={app.id} 
                onClick={() => setPreviewApp(app)}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group"
                title="Click to view candidate preview"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                  {app.applicant?.name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 text-sm truncate group-hover:text-primary-600 transition-colors">{app.applicant?.name}</p>
                  <p className="text-xs text-slate-500 truncate">{app.job?.title}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                  app.status === 'hired' ? 'bg-emerald-50 text-emerald-600' :
                  app.status === 'rejected' ? 'bg-rose-50 text-rose-600' :
                  app.status === 'shortlisted' ? 'bg-amber-50 text-amber-600' :
                  'bg-blue-50 text-blue-600'
                }`}>
                  {app.status?.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Interviews */}
      <div className="dashboard-card p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Upcoming Interviews</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(analytics?.upcomingInterviews || []).slice(0, 6).map((interview) => (
            <div key={interview.id} className="p-4 border border-slate-100 rounded-xl hover:border-primary-200 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-white font-bold text-sm">
                  {interview.application?.applicant?.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-slate-900 text-sm">{interview.application?.applicant?.name}</p>
                  <p className="text-xs text-slate-500">{interview.application?.job?.title}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {interview.scheduled_date}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {interview.scheduled_time}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                  interview.mode === 'video_call' ? 'bg-blue-50 text-blue-600' :
                  interview.mode === 'in_person' ? 'bg-emerald-50 text-emerald-600' :
                  'bg-amber-50 text-amber-600'
                }`}>
                  {interview.mode?.replace('_', ' ')}
                </span>
                <span className="text-xs text-slate-400">with {interview.interviewer?.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Application Preview Modal */}
      {previewApp && (
        <ApplicationPreviewModal
          app={previewApp}
          onClose={() => setPreviewApp(null)}
          onUpdateStatus={async (id, status) => {
            try {
              await api.put(`/applications/${id}/status`, { status })
              setPreviewApp(prev => prev && prev.id === id ? { ...prev, status } : prev)
            } catch (err) {
              alert(err.response?.data?.message || 'Failed to update status')
            }
          }}
        />
      )}
    </div>
  )
}
