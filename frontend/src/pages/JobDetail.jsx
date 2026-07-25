import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { api } from '../store/authStore'
import { useAuthStore } from '../store/authStore'
import { MapPin, DollarSign, Clock, Briefcase, GraduationCap, ArrowLeft, Send, Loader2, CheckCircle, AlertCircle } from 'lucide-react'

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()
  const [coverLetter, setCoverLetter] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const [showApplyForm, setShowApplyForm] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const handleFormSubmit = (e) => {
    e.preventDefault()
    setSubmitError('')
    if (!resumeFile && !user?.applicantProfile?.resume_url) {
      setSubmitError('Please upload a resume to submit your application.')
      return
    }
    applyMutation.mutate()
  }

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: async () => {
      const res = await api.get(`/jobs/${id}`)
      return res.data
    },
  })

  const applyMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData()
      formData.append('job_id', id)
      formData.append('cover_letter', coverLetter)
      if (resumeFile) {
        formData.append('resume', resumeFile)
      }
      // Do NOT set Content-Type header manually — browser must set multipart boundary
      return api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    },
    onSuccess: () => {
      setShowApplyForm(false)
      setCoverLetter('')
      setResumeFile(null)
      setSubmitError('')
      setShowSuccessModal(true)
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to submit application. Please try again.'
      setSubmitError(msg)
    }
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!job) {
    return (
      <div className="text-center py-20">
        <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-900">Job not found</h3>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/jobs" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to jobs
      </Link>

      <div className="dashboard-card p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">{job.title}</h1>
            <p className="text-slate-500 text-sm">{job.department} · Posted by {job.postedBy?.name}</p>
          </div>
          {isAuthenticated && user?.role === 'applicant' && !showApplyForm && (
            <button
              onClick={() => {
                setShowApplyForm(true)
                setSubmitError('')
                setTimeout(() => {
                  document.getElementById('apply-form-section')?.scrollIntoView({ behavior: 'smooth' })
                }, 100)
              }}
              className="btn-primary"
            >
              <Send className="w-4 h-4" />
              Apply Now
            </button>
          )}
          {!isAuthenticated && (
            <Link to="/login" className="btn-primary">
              Sign in to Apply
            </Link>
          )}
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <span className="flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg">
            <MapPin className="w-4 h-4 text-slate-400" />
            {job.location}
          </span>
          {(job.salary_min || job.salary_max) && (
            <span className="flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg">
              <DollarSign className="w-4 h-4 text-slate-400" />
              ${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}
            </span>
          )}
          <span className="flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg">
            <Briefcase className="w-4 h-4 text-slate-400" />
            {job.employment_type?.replace(/_/g, ' ')}
          </span>
          <span className="flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg">
            <GraduationCap className="w-4 h-4 text-slate-400" />
            {job.experience_level}
          </span>
          <span className="flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg">
            <Clock className="w-4 h-4 text-slate-400" />
            {job.views_count} views
          </span>
        </div>

        {job.skills_required && job.skills_required.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {job.skills_required.map((skill) => (
              <span key={skill} className="px-3 py-1 bg-primary-50 text-primary-600 text-sm font-medium rounded-lg">
                {skill}
              </span>
            ))}
          </div>
        )}

        <div className="prose prose-slate max-w-none">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Description</h3>
          <p className="text-slate-600 leading-relaxed whitespace-pre-line">{job.description}</p>

          {job.requirements && (
            <>
              <h3 className="text-lg font-semibold text-slate-900 mb-3 mt-6">Requirements</h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">{job.requirements}</p>
            </>
          )}

          {job.responsibilities && (
            <>
              <h3 className="text-lg font-semibold text-slate-900 mb-3 mt-6">Responsibilities</h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">{job.responsibilities}</p>
            </>
          )}
        </div>
      </div>

      {/* Apply Form */}
      {showApplyForm && (
        <div id="apply-form-section" className="dashboard-card p-8 animate-fade-in mt-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Submit Your Application</h3>

          {submitError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {submitError}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Cover Letter</label>
              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={6}
                className="input-field resize-none"
                placeholder="Tell us why you're a great fit for this role..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Resume (PDF, DOC, DOCX)
                {user?.applicantProfile?.resume_url ? ' · Optional if you have one saved' : ' · Required'}
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  setResumeFile(e.target.files[0] || null)
                  setSubmitError('')
                }}
                className="input-field py-2"
              />
              {user?.applicantProfile?.resume_url && !resumeFile && (
                <p className="text-xs text-emerald-600 mt-1">
                  ✓ Your saved resume will be used if no file is uploaded.
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={applyMutation.isPending}
                className="btn-primary"
              >
                {applyMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {applyMutation.isPending ? 'Submitting...' : 'Submit Application'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowApplyForm(false)
                  setSubmitError('')
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showSuccessModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-xl border border-slate-100 animate-scale-in">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Application Submitted!</h3>
            <p className="text-slate-600 mb-8">
              Your application has been successfully sent to the recruitment team. You can track its progress in your dashboard.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setShowSuccessModal(false)
                  navigate('/dashboard')
                }}
                className="btn-primary w-full py-3 justify-center text-sm font-semibold"
              >
                Go to Dashboard
              </button>
              <button
                onClick={() => {
                  setShowSuccessModal(false)
                  navigate('/jobs')
                }}
                className="btn-secondary w-full py-3 justify-center text-sm font-semibold"
              >
                Apply for Another Job
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
