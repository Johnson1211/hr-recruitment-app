import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../store/authStore'
import { Search, MapPin, DollarSign, Clock, Filter, ChevronDown, Briefcase } from 'lucide-react'

export default function JobListings() {
  const [searchParams] = useSearchParams()
  const initialSearch = searchParams.get('search') || ''

  const [filters, setFilters] = useState({
    search: initialSearch,
    department: '',
    location: '',
    employment_type: '',
    experience_level: '',
  })
  const [showFilters, setShowFilters] = useState(false)
  const [page, setPage] = useState(1)

  // Sync search state if URL search query changes (e.g. from navbar search)
  useEffect(() => {
    const urlSearch = searchParams.get('search') || ''
    setFilters(f => ({ ...f, search: urlSearch }))
  }, [searchParams])

  const { data, isLoading } = useQuery({
    queryKey: ['jobs', filters, page],
    queryFn: async () => {
      const activeFilters = {}
      Object.keys(filters).forEach(key => {
        if (filters[key] !== '') {
          activeFilters[key] = filters[key]
        }
      })
      const params = new URLSearchParams({ ...activeFilters, page, limit: '10' })
      const res = await api.get(`/jobs?${params}`)
      return res.data
    },
  })

  const jobs = data?.jobs || []
  const pagination = data?.pagination

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Browse Jobs</h1>
        <p className="text-slate-500">Find your next career opportunity from {pagination?.total || 0} open positions</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex-1 flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-2.5">
            <Search className="w-5 h-5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search by title, company, or keywords..."
              className="flex-1 bg-transparent text-sm focus:outline-none w-full"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filters
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-100">
            <select
              className="input-field"
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
            >
              <option value="">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Product">Product</option>
              <option value="Design">Design</option>
              <option value="Sales">Sales</option>
              <option value="Marketing">Marketing</option>
              <option value="HR">HR</option>
            </select>
            <select
              className="input-field"
              value={filters.employment_type}
              onChange={(e) => setFilters({ ...filters, employment_type: e.target.value })}
            >
              <option value="">All Types</option>
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="freelance">Freelance</option>
            </select>
            <select
              className="input-field"
              value={filters.experience_level}
              onChange={(e) => setFilters({ ...filters, experience_level: e.target.value })}
            >
              <option value="">All Levels</option>
              <option value="entry">Entry Level</option>
              <option value="mid">Mid Level</option>
              <option value="senior">Senior Level</option>
              <option value="lead">Lead</option>
              <option value="executive">Executive</option>
            </select>
            <input
              type="text"
              placeholder="Location"
              className="input-field"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            />
          </div>
        )}
      </div>

      {/* Jobs Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-20">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No jobs found</h3>
          <p className="text-slate-500 mt-1">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <Link
              key={job.id}
              to={`/jobs/${job.id}`}
              className="dashboard-card p-6 hover:border-primary-200 group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-slate-900 group-hover:text-primary-600 transition-colors">
                      {job.title}
                    </h3>
                    <span className="px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-medium rounded-md capitalize">
                      {job.employment_type?.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mb-3 line-clamp-2">{job.description}</p>
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      ${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {job.views_count} views
                    </span>
                  </div>
                  {job.skills_required && (
                    <div className="flex gap-2 mt-3">
                      {job.skills_required.slice(0, 4).map((skill) => (
                        <span key={skill} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-md">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-right ml-4">
                  <p className="text-xs text-slate-400">{job.applications_count} applied</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium disabled:opacity-50 hover:bg-slate-50"
          >
            Previous
          </button>
          <span className="text-sm text-slate-500">
            Page {page} of {pagination.pages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
            disabled={page === pagination.pages}
            className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium disabled:opacity-50 hover:bg-slate-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
