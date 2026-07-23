import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from './store/authStore'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import JobListings from './pages/JobListings'
import JobDetail from './pages/JobDetail'
import ApplicantDashboard from './pages/ApplicantDashboard'
import MyApplications from './pages/MyApplications'
import ProfilePage from './pages/ProfilePage'
import AdminDashboard from './pages/AdminDashboard'
import JobManagement from './pages/JobManagement'
import ApplicationsManagement from './pages/ApplicationsManagement'
import InterviewScheduler from './pages/InterviewScheduler'
import UserManagement from './pages/UserManagement'
import NotificationsPage from './pages/NotificationsPage'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  const { fetchUser } = useAuthStore()

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      fetchUser()
    }
  }, [])

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<Layout />}>
        <Route element={<ProtectedRoute />}>
          <Route path="/jobs" element={<JobListings />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['applicant']} />}>
          <Route path="/dashboard" element={<ApplicantDashboard />} />
          <Route path="/my-applications" element={<MyApplications />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/jobs" element={<JobManagement />} />
          <Route path="/admin/applications" element={<ApplicationsManagement />} />
          <Route path="/admin/interviews" element={<InterviewScheduler />} />
          <Route path="/admin/users" element={<UserManagement />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
