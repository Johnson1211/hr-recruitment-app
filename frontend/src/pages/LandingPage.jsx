import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Briefcase, Search, Users, TrendingUp, ArrowRight, CheckCircle } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore, api } from '../store/authStore'

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()

  const { data } = useQuery({
    queryKey: ['landing-jobs'],
    queryFn: async () => {
      const res = await api.get('/jobs?limit=3')
      return res.data
    }
  })

  const jobs = data?.jobs || []

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    if (!isAuthenticated || user?.role !== 'applicant') {
      navigate('/login')
    } else {
      navigate(`/jobs?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const handleJobClick = (e, jobId) => {
    e.preventDefault()
    if (!isAuthenticated || user?.role !== 'applicant') {
      navigate('/login')
    } else {
      navigate(`/jobs/${jobId}`)
    }
  }

  const handleBrowseJobsClick = (e) => {
    e.preventDefault()
    if (!isAuthenticated || user?.role !== 'applicant') {
      navigate('/login')
    } else {
      navigate('/jobs')
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <nav className="flex items-center justify-between px-8 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-cyan-500 rounded-lg flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl">WorkNest</span>
        </div>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <Link 
              to={user?.role === 'admin' ? '/admin' : '/dashboard'} 
              className="px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600 transition-colors"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">Sign In</Link>
              <Link to="/register" className="px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600 transition-colors">
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="px-8 py-20 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-sm font-medium mb-6">
              <TrendingUp className="w-4 h-4" />
              Now hiring 500+ positions
            </div>
            <h1 className="text-5xl font-bold text-slate-900 leading-tight mb-6">
              Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-cyan-500">Dream Job</span> Today
            </h1>
            <p className="text-lg text-slate-500 mb-8 leading-relaxed">
              Connect with top employers and discover opportunities that match your skills. 
              Our intelligent matching system helps you find the perfect role.
            </p>
            <div className="flex items-center gap-4">
              <button 
                onClick={handleBrowseJobsClick} 
                className="px-6 py-3 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors flex items-center gap-2 cursor-pointer"
              >
                Browse Jobs <ArrowRight className="w-4 h-4" />
              </button>
              <Link to="/register" className="px-6 py-3 border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
                Create Account
              </Link>
            </div>
            <div className="flex items-center gap-6 mt-10 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-primary-500" />
                <span>10,000+ Jobs</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-primary-500" />
                <span>500+ Companies</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-primary-500" />
                <span>Free to Apply</span>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-200 to-cyan-200 rounded-3xl blur-3xl opacity-30" />
            <div className="relative bg-white rounded-3xl shadow-2xl p-8 border border-slate-100">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 mb-6">
                <Search className="w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search job title or keyword"
                  className="flex-1 text-sm focus:outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium">Search</button>
              </form>
              <div className="space-y-3">
                {jobs.map((job) => (
                  <div 
                    onClick={(e) => handleJobClick(e, job.id)} 
                    key={job.id} 
                    className="block p-4 rounded-xl border border-slate-100 hover:border-primary-200 hover:shadow-sm transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-900">{job.title}</h3>
                        <p className="text-sm text-slate-500 mt-1">{job.department} &middot; {job.location}</p>
                      </div>
                      <span className="text-sm font-medium text-primary-600">
                        ${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-md capitalize">
                        {job.employment_type?.replace('_', ' ')}
                      </span>
                      {job.skills_required?.slice(0, 2).map(skill => (
                        <span key={skill} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-md">{skill}</span>
                      ))}
                    </div>
                  </div>
                ))}
                {jobs.length === 0 && (
                  <div className="text-center py-8 text-slate-400 text-sm">
                    No active job listings found.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-8 py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Choose WorkNest?</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">Everything you need to manage your recruitment process efficiently</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Search, title: 'Smart Search', desc: 'Find jobs that match your skills with our AI-powered matching system.' },
              { icon: Users, title: 'Track Applications', desc: 'Monitor your application status in real-time with visual progress tracking.' },
              { icon: TrendingUp, title: 'Career Growth', desc: 'Get insights and recommendations to advance your career.' },
            ].map((feature, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-lg transition-all">
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary-500" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
