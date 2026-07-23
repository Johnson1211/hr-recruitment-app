import { useState } from 'react'
import { BACKEND_URL } from '../store/authStore'
import { 
  X, User, Mail, Phone, MapPin, Briefcase, GraduationCap, 
  FileText, Download, Eye, Calendar, DollarSign, Clock, 
  CheckCircle, Globe, Linkedin, Github, Sparkles, ExternalLink,
  RefreshCw, AlertCircle
} from 'lucide-react'

export default function ApplicationPreviewModal({ app, onClose, onUpdateStatus, isUpdating }) {
  if (!app) return null

  const applicant = app.applicant || {}
  const profile = applicant.applicantProfile || {}
  const job = app.job || {}

  const resumeFullUrl = app.resume_url
    ? (app.resume_url.startsWith('http') ? app.resume_url : `${BACKEND_URL}${app.resume_url}`)
    : null

  const isPdf = app.resume_url && app.resume_url.toLowerCase().endsWith('.pdf')

  const statusOptions = [
    { value: 'applied', label: 'Applied', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { value: 'under_review', label: 'Under Review', color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { value: 'shortlisted', label: 'Shortlisted', color: 'bg-violet-50 text-violet-700 border-violet-200' },
    { value: 'interview_scheduled', label: 'Interview Scheduled', color: 'bg-orange-50 text-orange-700 border-orange-200' },
    { value: 'hired', label: 'Hired', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { value: 'rejected', label: 'Rejected', color: 'bg-rose-50 text-rose-700 border-rose-200' },
  ]

  const currentStatusObj = statusOptions.find(s => s.value === app.status) || {
    label: app.status?.replace(/_/g, ' ') || 'Applied',
    color: 'bg-slate-100 text-slate-700 border-slate-200'
  }

  // Parse skills safely
  let skillsList = []
  if (Array.isArray(profile.skills)) {
    skillsList = profile.skills
  } else if (typeof profile.skills === 'string' && profile.skills.trim()) {
    skillsList = profile.skills.split(',').map(s => s.trim()).filter(Boolean)
  }

  // Parse education & experience safely
  const educationList = Array.isArray(profile.education) ? profile.education : []
  const experienceList = Array.isArray(profile.experience) ? profile.experience : []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100 my-8 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-primary-950 to-slate-900 p-6 text-white flex-shrink-0 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all cursor-pointer"
            title="Close Preview"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pr-10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-cyan-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg flex-shrink-0 border-2 border-white/20">
              {applicant.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap mb-1">
                <h2 className="text-2xl font-bold text-white tracking-tight">{applicant.name || 'Applicant'}</h2>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${currentStatusObj.color}`}>
                  {currentStatusObj.label}
                </span>
              </div>

              <p className="text-primary-200 text-sm font-medium flex items-center gap-2 flex-wrap">
                <Briefcase className="w-4 h-4 text-cyan-400 inline" />
                Applied for: <span className="text-white font-semibold">{job.title || 'Position'}</span>
                {job.department && (
                  <span className="text-primary-300">({job.department})</span>
                )}
              </p>

              <div className="flex items-center gap-4 text-xs text-slate-300 mt-2 flex-wrap">
                {applicant.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-primary-400" />
                    {applicant.email}
                  </span>
                )}
                {applicant.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    {applicant.phone}
                  </span>
                )}
                {app.applied_at && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    Applied {new Date(app.applied_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Toolbar / Quick Status Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span>Update Status:</span>
            {onUpdateStatus && (
              <select
                value={app.status || 'applied'}
                onChange={(e) => onUpdateStatus(app.id, e.target.value)}
                disabled={isUpdating}
                className="bg-white border border-slate-300 text-slate-800 text-xs font-semibold rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-primary-500 focus:outline-none cursor-pointer"
              >
                {statusOptions.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            )}
            {isUpdating && <RefreshCw className="w-3.5 h-3.5 text-primary-500 animate-spin" />}
          </div>

          {/* Quick Resume Download / View buttons in Toolbar */}
          <div className="flex items-center gap-2">
            {resumeFullUrl ? (
              <>
                <a
                  href={resumeFullUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Eye className="w-3.5 h-3.5 text-primary-600" />
                  View Resume File
                </a>
                <a
                  href={resumeFullUrl}
                  download
                  className="px-3.5 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Resume
                </a>
              </>
            ) : (
              <span className="text-xs text-slate-400 font-medium italic flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                No custom resume uploaded
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700">
          
          {/* Quick Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {profile.preferred_location && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-rose-500" /> Preferred Location
                </span>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{profile.preferred_location}</p>
              </div>
            )}
            {(profile.expected_salary_min || profile.expected_salary_max) && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-emerald-500" /> Expected Salary
                </span>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  ${Number(profile.expected_salary_min || 0).toLocaleString()} - ${Number(profile.expected_salary_max || 0).toLocaleString()}
                </p>
              </div>
            )}
            {profile.notice_period_days !== undefined && profile.notice_period_days !== null && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-500" /> Notice Period
                </span>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{profile.notice_period_days} Days</p>
              </div>
            )}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-blue-500" /> Relocation
              </span>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">
                {profile.willing_to_relocate ? 'Willing to Relocate' : 'Not Specified'}
              </p>
            </div>
          </div>

          {/* About / Bio */}
          {profile.bio && (
            <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-2 flex items-center gap-2">
                <User className="w-4 h-4 text-primary-500" />
                About Candidate
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{profile.bio}</p>
            </div>
          )}

          {/* Candidate Skills */}
          {skillsList.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Key Skills & Qualifications
              </h3>
              <div className="flex flex-wrap gap-2">
                {skillsList.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 bg-primary-50 text-primary-700 font-semibold text-xs rounded-xl border border-primary-100 shadow-2xs"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Social & Portfolio Links */}
          {(profile.portfolio_url || profile.linkedin_url || profile.github_url) && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-500" />
                External Profiles & Portfolio
              </h3>
              <div className="flex flex-wrap gap-3">
                {profile.portfolio_url && (
                  <a
                    href={profile.portfolio_url.startsWith('http') ? profile.portfolio_url : `https://${profile.portfolio_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Globe className="w-4 h-4 text-primary-600" />
                    Portfolio / Website
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                )}
                {profile.linkedin_url && (
                  <a
                    href={profile.linkedin_url.startsWith('http') ? profile.linkedin_url : `https://${profile.linkedin_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Linkedin className="w-4 h-4 text-blue-600" />
                    LinkedIn Profile
                    <ExternalLink className="w-3 h-3 text-blue-400" />
                  </a>
                )}
                {profile.github_url && (
                  <a
                    href={profile.github_url.startsWith('http') ? profile.github_url : `https://${profile.github_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Github className="w-4 h-4 text-slate-200" />
                    GitHub Profile
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Cover Letter Section */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary-500" />
              Cover Letter
            </h3>
            {app.cover_letter ? (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm text-slate-700 whitespace-pre-line leading-relaxed italic">
                "{app.cover_letter}"
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No cover letter submitted for this application.</p>
            )}
          </div>

          {/* Experience Section */}
          {experienceList.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-500" />
                Work Experience
              </h3>
              <div className="space-y-3">
                {experienceList.map((exp, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-slate-900 text-sm">{exp.title || 'Role'}</h4>
                        <p className="text-xs text-slate-600 font-medium">{exp.company || 'Company'}</p>
                      </div>
                      <span className="text-xs text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {exp.start_date || ''} - {exp.end_date || 'Present'}
                      </span>
                    </div>
                    {exp.description && (
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">{exp.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education Section */}
          {educationList.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-violet-500" />
                Education Background
              </h3>
              <div className="space-y-3">
                {educationList.map((edu, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-slate-900 text-sm">{edu.degree || 'Degree'} {edu.field_of_study ? `in ${edu.field_of_study}` : ''}</h4>
                        <p className="text-xs text-slate-600 font-medium">{edu.institution || 'University/Institute'}</p>
                      </div>
                      <span className="text-xs text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {edu.start_year || ''} - {edu.end_year || 'Present'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Embedded Resume Preview if PDF */}
          {resumeFullUrl && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-600" />
                  Attached Resume Preview
                </h3>
                <a
                  href={resumeFullUrl}
                  download
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download File
                </a>
              </div>

              {isPdf ? (
                <div className="w-full h-96 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shadow-inner">
                  <iframe
                    src={`${resumeFullUrl}#toolbar=0`}
                    title="Resume Preview"
                    className="w-full h-full border-none"
                  />
                </div>
              ) : (
                <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-3">
                  <FileText className="w-10 h-10 text-primary-500 mx-auto" />
                  <p className="text-sm font-semibold text-slate-800">Uploaded Resume Document</p>
                  <div className="flex justify-center gap-3">
                    <a
                      href={resumeFullUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-primary text-xs py-2 px-4"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Resume
                    </a>
                    <a
                      href={resumeFullUrl}
                      download
                      className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Resume
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 px-6 flex justify-between items-center flex-shrink-0">
          <span className="text-xs text-slate-400">Application ID: {app.id}</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Close Preview
          </button>
        </div>

      </div>
    </div>
  )
}
