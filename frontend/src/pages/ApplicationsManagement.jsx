import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api, BACKEND_URL } from '../store/authStore'
import { 
  CheckCircle, XCircle, UserCheck, Calendar, Eye, Loader2, 
  Filter, Download, FileText, LayoutGrid, List, Search, RefreshCw, AlertCircle, User
} from 'lucide-react'
import ApplicationPreviewModal from '../components/ApplicationPreviewModal'

export default function ApplicationsManagement() {
  const queryClient = useQueryClient()
  const [selectedJob, setSelectedJob] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [groupByJob, setGroupByJob] = useState(true)
  const [selectedApps, setSelectedApps] = useState([])
  const [previewApp, setPreviewApp] = useState(null)

  const { data: jobs } = useQuery({
    queryKey: ['admin-jobs-list'],
    queryFn: async () => {
      const res = await api.get('/jobs/admin')
      return res.data.jobs
    },
  })

  const { data: applications, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-all-applications'],
    queryFn: async () => {
      const res = await api.get('/applications')
      return res.data
    },
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/applications/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-all-applications'] })
      queryClient.invalidateQueries({ queryKey: ['admin-jobs-list'] })
    },
    onError: (err) => alert(err.response?.data?.message || 'Failed to update application status.')
  })

  const bulkStatusMutation = useMutation({
    mutationFn: ({ ids, status }) => api.post('/applications/bulk-status', { ids, status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-all-applications'] })
      queryClient.invalidateQueries({ queryKey: ['admin-jobs-list'] })
      setSelectedApps([])
      alert('Applications updated successfully!')
    },
    onError: (err) => alert(err.response?.data?.message || 'Failed to update applications.')
  })

  const allApps = applications || []

  // Filter logic
  const filteredApps = allApps.filter(app => {
    // Filter by Job ID
    if (selectedJob && app.job_id !== selectedJob) return false
    // Filter by Status
    if (statusFilter && app.status !== statusFilter) return false
    // Filter by Search Query (Applicant name/email)
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const nameMatch = app.applicant?.name?.toLowerCase().includes(query)
      const emailMatch = app.applicant?.email?.toLowerCase().includes(query)
      if (!nameMatch && !emailMatch) return false
    }
    return true
  })

  // Grouping logic
  const groupedApps = {}
  if (groupByJob) {
    filteredApps.forEach(app => {
      const jobId = app.job_id || 'unknown'
      const jobTitle = app.job?.title || 'Unknown Position'
      const department = app.job?.department || 'General'
      const location = app.job?.location || 'Remote'
      
      if (!groupedApps[jobId]) {
        groupedApps[jobId] = {
          jobId,
          jobTitle,
          department,
          location,
          applications: []
        }
      }
      groupedApps[jobId].applications.push(app)
    })
  }

  const groupedList = Object.values(groupedApps)

  const toggleSelection = (id) => {
    setSelectedApps(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  const toggleAll = (appsOnScreen) => {
    const idsOnScreen = appsOnScreen.map(a => a.id)
    const allSelected = idsOnScreen.every(id => selectedApps.includes(id))
    if (allSelected) {
      setSelectedApps(prev => prev.filter(id => !idsOnScreen.includes(id)))
    } else {
      setSelectedApps(prev => [...new Set([...prev, ...idsOnScreen])])
    }
  }

  const statusOptions = [
    { value: 'applied', label: 'Applied', color: 'bg-blue-50 text-blue-600 border border-blue-100' },
    { value: 'under_review', label: 'Under Review', color: 'bg-amber-50 text-amber-600 border border-amber-100' },
    { value: 'shortlisted', label: 'Shortlisted', color: 'bg-violet-50 text-violet-600 border border-violet-100' },
    { value: 'interview_scheduled', label: 'Interview Scheduled', color: 'bg-orange-50 text-orange-600 border border-orange-100' },
    { value: 'hired', label: 'Hired', color: 'bg-emerald-50 text-emerald-600 border border-emerald-100' },
    { value: 'rejected', label: 'Rejected', color: 'bg-rose-50 text-rose-600 border border-rose-100' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Applications</h1>
          <p className="text-slate-500 text-sm mt-0.5">Review, filter, group and manage candidate applications</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => refetch()} 
            className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          
          {/* Grouping Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setGroupByJob(true)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                groupByJob 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Group by Job
            </button>
            <button
              onClick={() => setGroupByJob(false)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                !groupByJob 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Ungrouped List
            </button>
          </div>
        </div>
      </div>

      {/* Filters Area */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search candidate name, email..."
            className="input-field pl-10"
          />
        </div>
        
        <div>
          <select 
            value={selectedJob} 
            onChange={e => setSelectedJob(e.target.value)} 
            className="input-field"
          >
            <option value="">All Job Postings</option>
            {(jobs || []).map(job => (
              <option key={job.id} value={job.id}>{job.title}</option>
            ))}
          </select>
        </div>

        <div>
          <select 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)} 
            className="input-field"
          >
            <option value="">All Statuses</option>
            {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {/* Info stats badge */}
        <div className="flex items-center justify-end px-2 text-sm text-slate-500 font-medium">
          Showing {filteredApps.length} of {allApps.length} applications
        </div>
      </div>

      {/* Bulk action header */}
      {selectedApps.length > 0 && (
        <div className="flex items-center justify-between p-4 bg-primary-50 rounded-xl border border-primary-100 animate-fade-in">
          <div className="flex items-center gap-3">
            <span className="text-sm text-primary-700 font-semibold">{selectedApps.length} applications selected</span>
            <button 
              onClick={() => setSelectedApps([])} 
              className="text-xs text-primary-600 hover:text-primary-700 underline font-medium"
            >
              Deselect All
            </button>
          </div>
          <div className="flex gap-2">
            {statusOptions.map(s => (
              <button 
                key={s.value} 
                onClick={() => bulkStatusMutation.mutate({ ids: selectedApps, status: s.value })}
                className="px-3 py-1.5 bg-white text-xs font-semibold text-slate-700 rounded-lg hover:bg-slate-50 border border-slate-200 transition-colors shadow-sm"
              >
                Mark {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-20 dashboard-card">
          <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
          <span className="ml-3 text-slate-500 font-medium">Loading applications...</span>
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div className="dashboard-card p-8 text-center">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <p className="text-slate-700 font-medium mb-1">Failed to load applications</p>
          <p className="text-sm text-slate-500 mb-4">{error?.response?.data?.message || error?.message || 'Network error'}</p>
          <button onClick={() => refetch()} className="btn-primary mx-auto">
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && filteredApps.length === 0 && (
        <div className="text-center py-20 dashboard-card">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900 mb-2">No applications found</h3>
          <p className="text-slate-500">
            {searchQuery || selectedJob || statusFilter 
              ? 'Try clearing your filters or search terms.' 
              : 'Candidates have not applied to any jobs yet.'}
          </p>
        </div>
      )}

      {/* Grouped view layout */}
      {!isLoading && !isError && groupByJob && groupedList.length > 0 && (
        <div className="space-y-8">
          {groupedList.map((group) => (
            <div key={group.jobId} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{group.jobTitle}</h2>
                  <span className="text-xs text-slate-500 font-medium">{group.department} &middot; {group.location}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-lg">
                    {group.applications.length} {group.applications.length === 1 ? 'applicant' : 'applicants'}
                  </span>
                  <button 
                    onClick={() => toggleAll(group.applications)}
                    className="text-xs text-slate-500 hover:text-slate-700 font-medium"
                  >
                    Select All
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {group.applications.map((app) => (
                  <ApplicationCard 
                    key={app.id} 
                    app={app} 
                    selectedApps={selectedApps} 
                    toggleSelection={toggleSelection}
                    statusOptions={statusOptions}
                    statusMutation={statusMutation}
                    showJobLabel={false}
                    onPreview={() => setPreviewApp(app)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Flat/Ungrouped view layout */}
      {!isLoading && !isError && !groupByJob && filteredApps.length > 0 && (
        <div className="space-y-3">
          <div className="flex justify-end pr-2">
            <button 
              onClick={() => toggleAll(filteredApps)}
              className="text-xs text-slate-500 hover:text-slate-700 font-medium"
            >
              Select/Deselect All Page
            </button>
          </div>
          {filteredApps.map((app) => (
            <ApplicationCard 
              key={app.id} 
              app={app} 
              selectedApps={selectedApps} 
              toggleSelection={toggleSelection}
              statusOptions={statusOptions}
              statusMutation={statusMutation}
              showJobLabel={true}
              onPreview={() => setPreviewApp(app)}
            />
          ))}
        </div>
      )}

      {/* Application Preview Modal */}
      {previewApp && (
        <ApplicationPreviewModal
          app={previewApp}
          onClose={() => setPreviewApp(null)}
          onUpdateStatus={(id, status) => {
            statusMutation.mutate({ id, status })
            setPreviewApp(prev => prev && prev.id === id ? { ...prev, status } : prev)
          }}
          isUpdating={statusMutation.isPending}
        />
      )}
    </div>
  )
}

function ApplicationCard({ app, selectedApps, toggleSelection, statusOptions, statusMutation, showJobLabel, onPreview }) {
  const currentStatusObj = statusOptions.find(s => s.value === app.status)
  
  return (
    <div className="dashboard-card p-5 hover:border-primary-200 transition-all">
      <div className="flex items-start gap-4">
        <input
          type="checkbox"
          checked={selectedApps.includes(app.id)}
          onChange={() => toggleSelection(app.id)}
          className="mt-1.5 w-4 h-4 text-primary-500 rounded border-slate-300 focus:ring-primary-500"
        />
        <div 
          onClick={onPreview}
          className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-cyan-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 cursor-pointer shadow-sm hover:opacity-90 transition-opacity"
          title="Click to view candidate preview"
        >
          {app.applicant?.name?.charAt(0)?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 
                  onClick={onPreview}
                  className="font-semibold text-slate-900 hover:text-primary-600 cursor-pointer transition-colors"
                >
                  {app.applicant?.name}
                </h4>
                {showJobLabel && (
                  <span className="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded">
                    Applied: {app.job?.title || 'Unknown Position'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">{app.applicant?.email}</p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={onPreview}
                className="px-3 py-1 bg-primary-50 hover:bg-primary-100 text-primary-700 text-xs font-semibold rounded-lg border border-primary-200 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-primary-600" />
                View Application
              </button>

              {/* Status Display badge */}
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                currentStatusObj?.color || 'bg-slate-100 text-slate-600 border-slate-200'
              }`}>
                {app.status?.replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          <p className="text-sm text-slate-600 mt-2 whitespace-pre-line leading-relaxed">{app.cover_letter}</p>
          
          {app.resume_url && (
            <div className="flex items-center gap-4 mt-3 p-2 bg-slate-50 border border-slate-100 rounded-xl max-w-fit">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <FileText className="w-4 h-4 text-primary-500" />
                Resume Uploaded
              </div>
              <div className="h-4 w-px bg-slate-200" />
              <button
                type="button"
                onClick={onPreview}
                className="text-xs font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1 cursor-pointer bg-transparent border-none p-0"
              >
                <Eye className="w-3.5 h-3.5" /> View Preview
              </button>
              <a
                href={app.resume_url.startsWith('http') ? app.resume_url : `${BACKEND_URL}${app.resume_url}`}
                download
                className="text-xs font-medium text-slate-600 hover:text-slate-800 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </a>
            </div>
          )}

          {/* Individual Status Actions */}
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 flex-wrap">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mr-1">Move To:</span>
            {statusOptions.filter(s => s.value !== app.status).map(s => (
              <button 
                key={s.value} 
                onClick={() => statusMutation.mutate({ id: app.id, status: s.value })}
                className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800 transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
