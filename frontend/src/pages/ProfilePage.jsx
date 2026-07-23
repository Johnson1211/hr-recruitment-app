import { useState, useEffect } from 'react'
import { useAuthStore, api } from '../store/authStore'
import { useMutation } from '@tanstack/react-query'
import { User, Mail, Phone, MapPin, Save, Loader2, Edit3 } from 'lucide-react'

export default function ProfilePage() {
  const { user, fetchUser } = useAuthStore()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    bio: '',
    skills: '',
    preferred_location: '',
  })

  // Keep form in sync whenever user data changes
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        bio: user.applicantProfile?.bio || '',
        skills: user.applicantProfile?.skills?.join(', ') || '',
        preferred_location: user.applicantProfile?.preferred_location || '',
      })
    }
  }, [user])

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      return api.put('/auth/me', data)
    },
    onSuccess: async (res) => {
      setIsEditing(false)
      // Fetch fresh user data from server so the view reflects changes
      await fetchUser()
      alert('Profile updated successfully!')
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to update profile.')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    updateMutation.mutate({
      name: formData.name,
      phone: formData.phone,
      bio: formData.bio,
      skills: formData.skills
        ? formData.skills.split(',').map(s => s.trim()).filter(Boolean)
        : [],
      preferred_location: formData.preferred_location,
    })
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">My Profile</h1>
      <p className="text-slate-500 mb-8">Manage your personal information and preferences</p>

      <div className="dashboard-card p-8">
        {/* Avatar + name header */}
        <div className="flex items-center gap-6 mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-cyan-500 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
            <p className="text-slate-500">{user?.email}</p>
            <span className="inline-block mt-1 px-3 py-1 bg-primary-50 text-primary-600 text-xs font-medium rounded-full capitalize">
              {user?.role}
            </span>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Bio</label>
              <textarea
                rows={4}
                value={formData.bio}
                onChange={e => setFormData({ ...formData, bio: e.target.value })}
                className="input-field resize-none"
                placeholder="Tell employers about yourself..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Skills (comma separated)</label>
              <input
                type="text"
                value={formData.skills}
                onChange={e => setFormData({ ...formData, skills: e.target.value })}
                className="input-field"
                placeholder="React, Node.js, Python..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Preferred Location</label>
              <input
                type="text"
                value={formData.preferred_location}
                onChange={e => setFormData({ ...formData, preferred_location: e.target.value })}
                className="input-field"
                placeholder="e.g. Remote, New York, London"
              />
            </div>
            <div className="flex items-center gap-3 pt-4">
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="btn-primary"
              >
                {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false)
                  // Reset form back to current user data
                  if (user) {
                    setFormData({
                      name: user.name || '',
                      phone: user.phone || '',
                      bio: user.applicantProfile?.bio || '',
                      skills: user.applicantProfile?.skills?.join(', ') || '',
                      preferred_location: user.applicantProfile?.preferred_location || '',
                    })
                  }
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-slate-400 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="text-sm font-medium text-slate-900">{user?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-slate-400 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="text-sm font-medium text-slate-900">{user?.phone || 'Not set'}</p>
                </div>
              </div>
            </div>

            {user?.applicantProfile?.preferred_location && (
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-slate-400 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Preferred Location</p>
                  <p className="text-sm font-medium text-slate-900">{user.applicantProfile.preferred_location}</p>
                </div>
              </div>
            )}

            <div>
              <p className="text-xs text-slate-500 mb-2">Bio</p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {user?.applicantProfile?.bio || 'No bio added yet. Click Edit Profile to add one.'}
              </p>
            </div>

            {user?.applicantProfile?.skills && user.applicantProfile.skills.length > 0 && (
              <div>
                <p className="text-xs text-slate-500 mb-2">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {user.applicantProfile.skills.map(skill => (
                    <span key={skill} className="px-3 py-1 bg-primary-50 text-primary-600 text-sm font-medium rounded-lg">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => setIsEditing(true)} className="btn-primary">
              <Edit3 className="w-4 h-4" />
              Edit Profile
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
