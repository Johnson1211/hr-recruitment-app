import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore, api } from '../store/authStore'
import { Calendar, Clock, Video, MapPin, CheckCircle, XCircle, Plus, Loader2, Eye, User } from 'lucide-react'
import ApplicationPreviewModal from '../components/ApplicationPreviewModal'

export default function InterviewScheduler() {
  const queryClient = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [previewApp, setPreviewApp] = useState(null)
  const { user } = useAuthStore()
  const [formData, setFormData] = useState({
    application_id: '', scheduled_date: '', scheduled_time: '',
    mode: 'video_call', location_or_link: '', interviewer_id: '', duration_minutes: 60
  })

  const { data: interviews, refetch } = useQuery({
    queryKey: ['interviews'],
    queryFn: async () => {
      const res = await api.get('/interviews')
      return res.data
    },
  })

  const { data: applications, isLoading: isAppsLoading } = useQuery({
    queryKey: ['interview-eligible-apps'],
    queryFn: async () => {
      const res = await api.get('/applications')
      return res.data || []
    },
  })

  const scheduleMutation = useMutation({
    mutationFn: (data) => api.post('/interviews', data),
    onSuccess: () => { 
      refetch() 
      queryClient.invalidateQueries({ queryKey: ['interview-eligible-apps'] })
      queryClient.invalidateQueries({ queryKey: ['admin-all-applications'] })
      setShowModal(false) 
      setFormData({
        application_id: '', scheduled_date: '', scheduled_time: '',
        mode: 'video_call', location_or_link: '', interviewer_id: '', duration_minutes: 60
      })
      alert('Interview scheduled successfully!')
    },
    onError: (err) => alert(err.response?.data?.message || 'Failed to schedule interview.')
  })

  const outcomeMutation = useMutation({
    mutationFn: ({ id, outcome }) => api.put(`/interviews/${id}/outcome`, { outcome }),
    onSuccess: () => {
      refetch()
      queryClient.invalidateQueries({ queryKey: ['admin-all-applications'] })
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.application_id) {
      alert('Please select a candidate application.')
      return
    }
    scheduleMutation.mutate({
      ...formData,
      interviewer_id: user?.id
    })
  }

  const interviewList = interviews || []

  // Candidates list sorted by status priority: shortlisted -> under_review -> interview_scheduled -> applied
  const statusPriority = { shortlisted: 1, under_review: 2, interview_scheduled: 3, applied: 4 }
  const eligibleApps = (applications || [])
    .filter(a => a.status !== 'rejected' && a.status !== 'hired')
    .sort((a, b) => (statusPriority[a.status] || 99) - (statusPriority[b.status] || 99))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Interview Scheduler</h1>
          <p className="text-slate-500 text-sm mt-0.5">Schedule and manage candidate interviews</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Schedule Interview
        </button>
      </div>

      {interviewList.length === 0 && (
        <div className="text-center py-16 dashboard-card">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-slate-900 mb-1">No interviews scheduled yet</h3>
          <p className="text-slate-500 text-sm mb-4">Click "Schedule Interview" to set up an interview with candidates.</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mx-auto">
            <Plus className="w-4 h-4" /> Schedule Interview
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {interviewList.map((interview) => (
          <div key={interview.id} className="dashboard-card p-6 hover:border-primary-200 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div 
                  onClick={() => interview.application && setPreviewApp(interview.application)}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-white font-bold text-sm cursor-pointer shadow-sm"
                  title="Click to view candidate info"
                >
                  {interview.application?.applicant?.name?.charAt(0) || 'C'}
                </div>
                <div>
                  <h4 
                    onClick={() => interview.application && setPreviewApp(interview.application)}
                    className="font-semibold text-slate-900 hover:text-primary-600 cursor-pointer transition-colors"
                  >
                    {interview.application?.applicant?.name || 'Candidate'}
                  </h4>
                  <p className="text-xs text-slate-500">{interview.application?.job?.title || 'Position'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {interview.application && (
                  <button
                    onClick={() => setPreviewApp(interview.application)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors"
                    title="View candidate details"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-600" />
                    Preview
                  </button>
                )}
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                  interview.outcome === 'passed' ? 'bg-emerald-50 text-emerald-600' :
                  interview.outcome === 'failed' ? 'bg-rose-50 text-rose-600' :
                  interview.outcome === 'pending' ? 'bg-amber-50 text-amber-600' :
                  'bg-blue-50 text-blue-600'
                }`}>
                  {interview.outcome}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-sm text-slate-600 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                {interview.scheduled_date}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                {interview.scheduled_time} ({interview.duration_minutes} min)
              </div>
              <div className="flex items-center gap-2">
                {interview.mode === 'video_call' ? <Video className="w-4 h-4 text-slate-400" /> : <MapPin className="w-4 h-4 text-slate-400" />}
                {interview.location_or_link}
              </div>
            </div>

            {interview.outcome === 'pending' && (
              <div className="flex gap-2">
                <button onClick={() => outcomeMutation.mutate({ id: interview.id, outcome: 'passed' })}
                  className="flex-1 py-2 bg-emerald-50 text-emerald-600 rounded-lg text-sm font-medium hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1">
                  <CheckCircle className="w-4 h-4" /> Pass
                </button>
                <button onClick={() => outcomeMutation.mutate({ id: interview.id, outcome: 'failed' })}
                  className="flex-1 py-2 bg-rose-50 text-rose-600 rounded-lg text-sm font-medium hover:bg-rose-100 transition-colors flex items-center justify-center gap-1">
                  <XCircle className="w-4 h-4" /> Fail
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Schedule Interview Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-8 shadow-2xl border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-2">Schedule Interview</h2>
            <p className="text-xs text-slate-500 mb-6">Select candidate and set date/time details for interview.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Select Candidate & Position
                </label>
                <select 
                  value={formData.application_id} 
                  onChange={e => setFormData({...formData, application_id: e.target.value})} 
                  className="input-field" 
                  required
                >
                  <option value="">-- Choose Candidate --</option>
                  {eligibleApps.map(app => (
                    <option key={app.id} value={app.id}>
                      {app.applicant?.name || 'Applicant'} — {app.job?.title || 'Job'} ({app.status?.replace(/_/g, ' ')})
                    </option>
                  ))}
                </select>
                {eligibleApps.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1">No active candidates available for interview scheduling.</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
                  <input type="date" value={formData.scheduled_date} onChange={e => setFormData({...formData, scheduled_date: e.target.value})} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Time</label>
                  <input type="time" value={formData.scheduled_time} onChange={e => setFormData({...formData, scheduled_time: e.target.value})} className="input-field" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Mode</label>
                <select value={formData.mode} onChange={e => setFormData({...formData, mode: e.target.value})} className="input-field">
                  <option value="video_call">Video Call (Google Meet / Zoom)</option>
                  <option value="in_person">In Person Office Interview</option>
                  <option value="phone">Phone Call</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Location / Link</label>
                <input type="text" value={formData.location_or_link} onChange={e => setFormData({...formData, location_or_link: e.target.value})} className="input-field" placeholder="e.g. meet.google.com/abc-defg-hij or Room 402" required />
              </div>
              <div className="flex items-center gap-3 pt-4">
                <button type="submit" disabled={scheduleMutation.isPending} className="btn-primary flex-1 justify-center">
                  {scheduleMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Schedule Interview'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Candidate Preview Modal */}
      {previewApp && (
        <ApplicationPreviewModal
          app={previewApp}
          onClose={() => setPreviewApp(null)}
          onUpdateStatus={async (id, status) => {
            try {
              await api.put(`/applications/${id}/status`, { status })
              setPreviewApp(prev => prev && prev.id === id ? { ...prev, status } : prev)
              queryClient.invalidateQueries({ queryKey: ['interview-eligible-apps'] })
              refetch()
            } catch (err) {
              alert(err.response?.data?.message || 'Failed to update status')
            }
          }}
        />
      )}
    </div>
  )
}
