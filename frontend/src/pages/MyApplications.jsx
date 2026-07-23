import { useQuery } from '@tanstack/react-query'
import { api } from '../store/authStore'
import { Link } from 'react-router-dom'
import { FileText, ArrowLeft, Clock, CheckCircle, XCircle, Sparkles, Briefcase } from 'lucide-react'

export default function MyApplications() {
  const { data: applications, isLoading } = useQuery({
    queryKey: ['my-applications'],
    queryFn: async () => {
      const res = await api.get('/applications/my-applications')
      return res.data
    },
  })

  const apps = applications || []

  const statusConfig = {
    applied: { color: 'bg-blue-50 text-blue-600', icon: FileText },
    under_review: { color: 'bg-amber-50 text-amber-600', icon: Clock },
    shortlisted: { color: 'bg-violet-50 text-violet-600', icon: Sparkles },
    interview_scheduled: { color: 'bg-orange-50 text-orange-600', icon: Briefcase },
    interview_completed: { color: 'bg-indigo-50 text-indigo-600', icon: CheckCircle },
    hired: { color: 'bg-emerald-50 text-emerald-600', icon: CheckCircle },
    rejected: { color: 'bg-rose-50 text-rose-600', icon: XCircle },
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <h1 className="text-3xl font-bold text-slate-900 mb-2">My Applications</h1>
      <p className="text-slate-500 mb-8">Track all your job applications and their status</p>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
        </div>
      ) : apps.length === 0 ? (
        <div className="text-center py-20 dashboard-card">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900 mb-2">No applications yet</h3>
          <p className="text-slate-500">Start applying to jobs to see them here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map((app) => {
            const config = statusConfig[app.status] || statusConfig.applied
            const StatusIcon = config.icon
            return (
              <div key={app.id} className="dashboard-card p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-slate-900">{app.job?.title}</h3>
                      <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {app.status?.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-1">{app.job?.department} · {app.job?.location}</p>
                    <p className="text-sm text-slate-500">Applied on {new Date(app.applied_at).toLocaleDateString()}</p>

                    {app.interview && (
                      <div className="mt-4 p-4 bg-blue-50 rounded-xl">
                        <p className="text-sm font-medium text-blue-700">Interview Details</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-blue-600">
                          <span>{app.interview.scheduled_date}</span>
                          <span>{app.interview.scheduled_time}</span>
                          <span className="capitalize">{app.interview.mode?.replace('_', ' ')}</span>
                        </div>
                        {app.interview.location_or_link && (
                          <p className="text-sm text-blue-500 mt-1">{app.interview.location_or_link}</p>
                        )}
                      </div>
                    )}
                  </div>
                  <Link
                    to={`/jobs/${app.job_id}`}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    View Job
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
