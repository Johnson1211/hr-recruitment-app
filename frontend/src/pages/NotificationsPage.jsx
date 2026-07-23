import { useQuery, useMutation } from '@tanstack/react-query'
import { api } from '../store/authStore'
import { Bell, Check, Loader2 } from 'lucide-react'

export default function NotificationsPage() {
  const { data: notifications, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get('/notifications')
      return res.data
    },
    refetchInterval: 4000,
  })

  const markReadMutation = useMutation({
    mutationFn: (id) => api.put(`/notifications/${id}/read`),
    onSuccess: () => refetch(),
  })

  const markAllReadMutation = useMutation({
    mutationFn: () => api.put('/notifications/read-all'),
    onSuccess: () => refetch(),
  })

  const notifs = notifications || []

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
          <p className="text-slate-500 mt-1">Stay updated on your applications and interviews</p>
        </div>
        {notifs.some(n => !n.read_status) && (
          <button onClick={() => markAllReadMutation.mutate()} className="btn-secondary text-sm">
            <Check className="w-4 h-4" />
            Mark all read
          </button>
        )}
      </div>

      <div className="space-y-3">
        {notifs.length === 0 ? (
          <div className="text-center py-20 dashboard-card">
            <Bell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900">No notifications</h3>
            <p className="text-slate-500">You are all caught up!</p>
          </div>
        ) : (
          notifs.map((notif) => (
            <div key={notif.id} className={`dashboard-card p-5 flex items-start gap-4 ${!notif.read_status ? 'border-primary-200 bg-primary-50/30' : ''}`}>
              <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${notif.read_status ? 'bg-slate-300' : 'bg-primary-500'}`} />
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className={`font-medium ${notif.read_status ? 'text-slate-600' : 'text-slate-900'}`}>{notif.title}</h4>
                    <p className="text-sm text-slate-500 mt-1">{notif.message}</p>
                  </div>
                  <span className="text-xs text-slate-400 whitespace-nowrap ml-4">
                    {new Date(notif.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
              {!notif.read_status && (
                <button onClick={() => markReadMutation.mutate(notif.id)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                  <Check className="w-4 h-4 text-slate-400" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
