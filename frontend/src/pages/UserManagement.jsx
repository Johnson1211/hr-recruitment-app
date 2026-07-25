import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { api } from '../store/authStore'
import { Users, Shield, UserX, UserCheck, Key, Lock, Loader2, X, Trash, Plus, Zap } from 'lucide-react'

export default function UserManagement() {
  const [selectedUserId, setSelectedUserId] = useState(null)
  const [selectedUserName, setSelectedUserName] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)

  // Add User states
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false)
  const [addUserData, setAddUserData] = useState({
    name: '', email: '', password: '', role: 'applicant', permission_level: 'hr_staff', department: ''
  })

  const { data: users, refetch, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const res = await api.get('/admin/users')
      return res.data
    },
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/admin/users/${id}/status`, { status }),
    onSuccess: () => refetch(),
  })

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => api.put(`/admin/users/${id}/role`, { role }),
    onSuccess: () => {
      refetch()
      alert('User role updated successfully!')
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to update user role.')
    }
  })

  const passwordMutation = useMutation({
    mutationFn: ({ id, password }) => api.put(`/admin/users/${id}/password`, { password }),
    onSuccess: () => {
      setIsPasswordModalOpen(false)
      setNewPassword('')
      setSelectedUserId(null)
      alert('Password updated successfully!')
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to update password.')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/users/${id}`),
    onSuccess: () => {
      refetch()
      alert('User deleted successfully!')
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to delete user.')
    }
  })

  const addUserMutation = useMutation({
    mutationFn: (data) => api.post('/admin/users', data),
    onSuccess: () => {
      setIsAddUserModalOpen(false)
      setAddUserData({ name: '', email: '', password: '', role: 'applicant', permission_level: 'hr_staff', department: '' })
      refetch()
      alert('User created successfully!')
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to create user.')
    }
  })

  const autoApplyMutation = useMutation({
    mutationFn: (id) => api.post(`/admin/users/${id}/auto-apply-schedule`),
    onSuccess: (res) => {
      refetch()
      alert(res.data?.message || 'Successfully auto-applied and scheduled interview!')
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to auto-apply and schedule.')
    }
  })

  const handleAutoApply = (id, name) => {
    if (window.confirm(`Are you sure you want to automatically apply "${name}" to an available job and schedule an interview?`)) {
      autoApplyMutation.mutate(id)
    }
  }

  const handleDeleteUser = (id, name) => {
    if (window.confirm(`Are you sure you want to permanently delete user "${name}"?`)) {
      deleteMutation.mutate(id)
    }
  }

  const handlePasswordSubmit = (e) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters.')
      return
    }
    passwordMutation.mutate({ id: selectedUserId, password: newPassword })
  }

  const handleAddUserSubmit = (e) => {
    e.preventDefault()
    if (addUserData.password.length < 6) {
      alert('Password must be at least 6 characters.')
      return
    }
    addUserMutation.mutate(addUserData)
  }

  const userList = users || []
  
  // Calculate summary stats
  const totalCount = userList.length
  const adminCount = userList.filter(u => u.role === 'admin').length
  const applicantCount = userList.filter(u => u.role === 'applicant').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">User Management</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage applicant and admin accounts, change roles, and reset passwords</p>
        </div>
        <button
          onClick={() => setIsAddUserModalOpen(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" /> Add New User
        </button>
      </div>

      {/* User Statistics Topbar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="dashboard-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-900">{totalCount}</h3>
            <p className="text-slate-500 text-sm">Total Registered Users</p>
          </div>
        </div>

        <div className="dashboard-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-violet-50 text-violet-500 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-900">{adminCount}</h3>
            <p className="text-slate-500 text-sm">Administrators</p>
          </div>
        </div>

        <div className="dashboard-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-900">{applicantCount}</h3>
            <p className="text-slate-500 text-sm">Applicants</p>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="dashboard-card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
            <span className="ml-3 text-slate-500">Loading users...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">User</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Role</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Joined</th>
                <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {userList.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                        {user.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 text-sm">{user.name}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <select
                        value={user.role}
                        onChange={(e) => roleMutation.mutate({ id: user.id, role: e.target.value })}
                        className="bg-white border border-slate-200 text-slate-800 text-xs font-semibold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
                      >
                        <option value="applicant">Applicant</option>
                        <option value="admin">Admin</option>
                      </select>
                      {user.role === 'admin' && (
                        <span className="text-[10px] text-slate-400 capitalize bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5">
                          {user.adminProfile?.permission_level || 'hr_staff'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      user.status === 'active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                      user.status === 'inactive' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                      'bg-amber-50 text-amber-600 border border-amber-100'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {/* Auto-Apply & Schedule Action (Applicants only) */}
                      {user.role === 'applicant' && (
                        <button
                          onClick={() => handleAutoApply(user.id, user.name)}
                          disabled={autoApplyMutation.isPending}
                          className="p-2 hover:bg-violet-50 rounded-lg text-slate-400 hover:text-violet-600 transition-colors disabled:opacity-50"
                          title="Auto-Apply & Schedule Interview"
                        >
                          {autoApplyMutation.isPending && autoApplyMutation.variables === user.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-violet-600" />
                          ) : (
                            <Zap className="w-4 h-4" />
                          )}
                        </button>
                      )}

                      {/* Password Reset Action */}
                      <button
                        onClick={() => {
                          setSelectedUserId(user.id)
                          setSelectedUserName(user.name)
                          setIsPasswordModalOpen(true)
                        }}
                        className="p-2 hover:bg-amber-50 rounded-lg text-slate-400 hover:text-amber-600 transition-colors"
                        title="Change Password"
                      >
                        <Key className="w-4 h-4" />
                      </button>

                      {/* Status Toggle Action */}
                      {user.status === 'active' ? (
                        <button onClick={() => statusMutation.mutate({ id: user.id, status: 'inactive' })}
                          className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                          title="Deactivate Account"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      ) : (
                        <button onClick={() => statusMutation.mutate({ id: user.id, status: 'active' })}
                          className="p-2 hover:bg-emerald-50 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors"
                          title="Activate Account"
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>
                      )}

                      {/* Delete User Action */}
                      <button
                        onClick={() => handleDeleteUser(user.id, user.name)}
                        className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                        title="Delete User"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-8 relative shadow-xl border border-slate-100">
            <button
              onClick={() => {
                setIsPasswordModalOpen(false)
                setSelectedUserId(null)
                setNewPassword('')
              }}
              className="absolute right-4 top-4 p-2 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Change Password</h2>
                <p className="text-xs text-slate-500 mt-0.5">Updating password for <strong>{selectedUserName}</strong></p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field"
                  placeholder="Min 6 characters"
                  required
                  minLength={6}
                />
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button
                  type="submit"
                  disabled={passwordMutation.isPending}
                  className="btn-primary w-full justify-center"
                >
                  {passwordMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Update Password'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(false)
                    setSelectedUserId(null)
                    setNewPassword('')
                  }}
                  className="btn-secondary w-full text-center"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-8 relative shadow-xl border border-slate-100">
            <button
              onClick={() => setIsAddUserModalOpen(false)}
              className="absolute right-4 top-4 p-2 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary-50 text-primary-500 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Add New User</h2>
                <p className="text-xs text-slate-500 mt-0.5">Register a new candidate or administrator account</p>
              </div>
            </div>

            <form onSubmit={handleAddUserSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={addUserData.name}
                  onChange={(e) => setAddUserData({ ...addUserData, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g. John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={addUserData.email}
                  onChange={(e) => setAddUserData({ ...addUserData, email: e.target.value })}
                  className="input-field"
                  placeholder="e.g. john@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <input
                  type="password"
                  value={addUserData.password}
                  onChange={(e) => setAddUserData({ ...addUserData, password: e.target.value })}
                  className="input-field"
                  placeholder="Min 6 characters"
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">System Role</label>
                <select
                  value={addUserData.role}
                  onChange={(e) => setAddUserData({ ...addUserData, role: e.target.value })}
                  className="input-field"
                >
                  <option value="applicant">Applicant</option>
                  <option value="admin">Administrator / HR</option>
                </select>
              </div>

              {addUserData.role === 'admin' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Permission Level</label>
                    <select
                      value={addUserData.permission_level}
                      onChange={(e) => setAddUserData({ ...addUserData, permission_level: e.target.value })}
                      className="input-field"
                    >
                      <option value="hr_staff">HR Staff</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Department</label>
                    <input
                      type="text"
                      value={addUserData.department}
                      onChange={(e) => setAddUserData({ ...addUserData, department: e.target.value })}
                      className="input-field"
                      placeholder="e.g. Recruitment, HR, Engineering"
                      required
                    />
                  </div>
                </>
              )}

              <div className="flex items-center gap-3 pt-4">
                <button
                  type="submit"
                  disabled={addUserMutation.isPending}
                  className="btn-primary w-full justify-center"
                >
                  {addUserMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Create User'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="btn-secondary w-full text-center"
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
