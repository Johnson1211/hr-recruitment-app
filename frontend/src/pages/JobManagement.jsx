import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../store/authStore'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Edit2, Trash2, Eye, X, Loader2, AlertCircle, RefreshCw } from 'lucide-react'

export default function JobManagement() {
  const queryClient = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editingJob, setEditingJob] = useState(null)
  const [formData, setFormData] = useState({
    title: '', description: '', requirements: '', responsibilities: '',
    department: '', location: '',
    salary_min: '', salary_max: '',
    employment_type: 'full_time', experience_level: 'mid', status: 'published'
  })

  const [searchParams] = useSearchParams()
  const [localSearch, setLocalSearch] = useState(searchParams.get('search') || '')

  useEffect(() => {
    setLocalSearch(searchParams.get('search') || '')
  }, [searchParams])

  const {
    data: jobsData,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery({
    queryKey: ['admin-jobs'],
    queryFn: async () => {
      const res = await api.get('/jobs/admin')
      return res.data  // { jobs: [...] }
    },
    retry: 2,
    staleTime: 0,           // always fresh
    refetchOnMount: true,   // refetch every time admin visits page
  })

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/jobs', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-jobs'] })
      setShowModal(false)
      resetForm()
    },
    onError: (err) => alert(err.response?.data?.message || 'Failed to create job.'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/jobs/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-jobs'] })
      setShowModal(false)
      setEditingJob(null)
    },
    onError: (err) => alert(err.response?.data?.message || 'Failed to update job.'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/jobs/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-jobs'] }),
    onError: (err) => alert(err.response?.data?.message || 'Failed to delete job.'),
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/jobs/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-jobs'] }),
  })

  const resetForm = () => {
    setFormData({
      title: '', description: '', requirements: '', responsibilities: '',
      department: '', location: '',
      salary_min: '', salary_max: '',
      employment_type: 'full_time', experience_level: 'mid', status: 'published'
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = { ...formData }
    data.salary_min = data.salary_min !== '' ? Number(data.salary_min) : undefined
    data.salary_max = data.salary_max !== '' ? Number(data.salary_max) : undefined
    if (data.salary_min === undefined) delete data.salary_min
    if (data.salary_max === undefined) delete data.salary_max

    if (editingJob) {
      updateMutation.mutate({ id: editingJob.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  // Safely extract the jobs array
  const allJobs = Array.isArray(jobsData?.jobs) ? jobsData.jobs : []

  const jobList = allJobs.filter(job => {
    if (!localSearch) return true
    const s = localSearch.toLowerCase()
    return (
      job.title?.toLowerCase().includes(s) ||
      job.department?.toLowerCase().includes(s) ||
      job.location?.toLowerCase().includes(s) ||
      job.description?.toLowerCase().includes(s)
    )
  })

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Job Management</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Create and manage job postings
            {allJobs.length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-semibold rounded-full">
                {allJobs.length} total
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => refetch()}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => { resetForm(); setEditingJob(null); setShowModal(true) }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" />
            Post New Job
          </button>
        </div>
      </div>

      {/* Search bar */}
      <input
        type="text"
        value={localSearch}
        onChange={e => setLocalSearch(e.target.value)}
        placeholder="Search jobs by title, department, or location..."
        className="input-field max-w-md"
      />

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-20 dashboard-card">
          <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
          <span className="ml-3 text-slate-500">Loading job listings...</span>
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div className="dashboard-card p-8 text-center">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <p className="text-slate-700 font-medium mb-1">Failed to load jobs</p>
          <p className="text-sm text-slate-500 mb-4">{error?.response?.data?.message || error?.message || 'Network error'}</p>
          <button onClick={() => refetch()} className="btn-primary mx-auto">
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && jobList.length === 0 && (
        <div className="text-center py-20 dashboard-card">
          <Plus className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900 mb-2">
            {localSearch ? 'No matching jobs found' : 'No jobs posted yet'}
          </h3>
          <p className="text-slate-500 mb-6">
            {localSearch ? 'Try a different search term.' : 'Click "Post New Job" to get started.'}
          </p>
          {!localSearch && (
            <button onClick={() => { resetForm(); setEditingJob(null); setShowModal(true) }} className="btn-primary mx-auto">
              <Plus className="w-4 h-4" /> Post New Job
            </button>
          )}
        </div>
      )}

      {/* Job cards */}
      {!isLoading && !isError && jobList.length > 0 && (
        <div className="grid gap-4">
          {jobList.map((job) => (
            <div key={job.id} className="dashboard-card p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="font-semibold text-slate-900 text-base">{job.title}</h3>
                    <select
                      value={job.status}
                      onChange={(e) => updateStatusMutation.mutate({ id: job.id, status: e.target.value })}
                      className={`border text-[10px] font-bold uppercase tracking-wider rounded-lg px-2.5 py-1 focus:outline-none cursor-pointer transition-all ${
                        job.status === 'published' ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100/50' :
                        job.status === 'closed'    ? 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100/50' :
                                                     'bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100/50'
                      }`}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Active</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <p className="text-sm text-slate-500 mb-2">{job.department} &middot; {job.location}</p>
                  <div className="flex items-center gap-4 text-sm text-slate-500 flex-wrap">
                    {(job.salary_min || job.salary_max) && (
                      <span>${job.salary_min?.toLocaleString()} – ${job.salary_max?.toLocaleString()}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <span className="font-medium text-slate-700">{job.applications_count ?? 0}</span> applications
                    </span>
                    <span>{job.views_count ?? 0} views</span>
                    <span className="capitalize text-xs px-2 py-0.5 bg-slate-100 rounded-md">
                      {job.employment_type?.replace(/_/g, ' ')}
                    </span>
                    <span className="capitalize text-xs px-2 py-0.5 bg-slate-100 rounded-md">
                      {job.experience_level}
                    </span>
                  </div>
                  {job.skills_required && job.skills_required.length > 0 && (
                    <div className="flex gap-1.5 mt-3 flex-wrap">
                      {job.skills_required.slice(0, 5).map(skill => (
                        <span key={skill} className="px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-medium rounded-md">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <Link
                    to={`/jobs/${job.id}`}
                    className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => {
                      setEditingJob(job)
                      setFormData({
                        title: job.title || '',
                        description: job.description || '',
                        requirements: job.requirements || '',
                        responsibilities: job.responsibilities || '',
                        department: job.department || '',
                        location: job.location || '',
                        salary_min: job.salary_min?.toString() || '',
                        salary_max: job.salary_max?.toString() || '',
                        employment_type: job.employment_type || 'full_time',
                        experience_level: job.experience_level || 'mid',
                        status: job.status || 'draft',
                      })
                      setShowModal(true)
                    }}
                    className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-blue-600 transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${job.title}"? This cannot be undone.`)) {
                        deleteMutation.mutate(job.id)
                      }
                    }}
                    className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                {editingJob ? 'Edit Job' : 'Post New Job'}
              </h2>
              <button
                onClick={() => { setShowModal(false); setEditingJob(null) }}
                className="p-2 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Job Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="input-field"
                  placeholder="e.g. Senior Frontend Developer"
                  required
                  minLength={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={e => setFormData({ ...formData, department: e.target.value })}
                    className="input-field"
                    placeholder="e.g. Engineering"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                    className="input-field"
                    placeholder="e.g. Remote, New York"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Min Salary ($)</label>
                  <input
                    type="number"
                    value={formData.salary_min}
                    onChange={e => setFormData({ ...formData, salary_min: e.target.value })}
                    className="input-field"
                    placeholder="e.g. 80000"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Max Salary ($)</label>
                  <input
                    type="number"
                    value={formData.salary_max}
                    onChange={e => setFormData({ ...formData, salary_max: e.target.value })}
                    className="input-field"
                    placeholder="e.g. 120000"
                    min="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
                  <select
                    value={formData.employment_type}
                    onChange={e => setFormData({ ...formData, employment_type: e.target.value })}
                    className="input-field"
                  >
                    <option value="full_time">Full Time</option>
                    <option value="part_time">Part Time</option>
                    <option value="contract">Contract</option>
                    <option value="internship">Internship</option>
                    <option value="freelance">Freelance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Level</label>
                  <select
                    value={formData.experience_level}
                    onChange={e => setFormData({ ...formData, experience_level: e.target.value })}
                    className="input-field"
                  >
                    <option value="entry">Entry</option>
                    <option value="mid">Mid</option>
                    <option value="senior">Senior</option>
                    <option value="lead">Lead</option>
                    <option value="executive">Executive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                    className="input-field"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description *</label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="input-field resize-none"
                  placeholder="Describe the role, company culture, and impact..."
                  required
                  minLength={10}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Requirements</label>
                <textarea
                  rows={3}
                  value={formData.requirements}
                  onChange={e => setFormData({ ...formData, requirements: e.target.value })}
                  className="input-field resize-none"
                  placeholder="Skills, experience, qualifications needed..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Responsibilities</label>
                <textarea
                  rows={3}
                  value={formData.responsibilities}
                  onChange={e => setFormData({ ...formData, responsibilities: e.target.value })}
                  className="input-field resize-none"
                  placeholder="Day-to-day tasks and ownership areas..."
                />
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <button type="submit" disabled={isPending} className="btn-primary">
                  {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {isPending ? 'Saving...' : editingJob ? 'Update Job' : 'Post Job'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingJob(null) }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
