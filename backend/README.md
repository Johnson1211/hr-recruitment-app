# HR Recruitment Backend

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example` and configure your database credentials.

3. Setup PostgreSQL database:
```bash
createdb hr_recruitment
```

4. Run migrations:
```bash
npm run migrate
```

5. Seed demo data:
```bash
npm run seed
```

6. Start server:
```bash
npm run dev
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register applicant
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/verify-email` - Verify email
- `GET /api/auth/me` - Get current user

### Jobs
- `GET /api/jobs` - List jobs (public)
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs` - Create job (admin)
- `PUT /api/jobs/:id` - Update job (admin)
- `DELETE /api/jobs/:id` - Delete job (admin)
- `GET /api/jobs/:id/applications` - Get applications for job (admin)

### Applications
- `POST /api/applications` - Apply to job (applicant)
- `GET /api/applications/my-applications` - My applications (applicant)
- `GET /api/applications/:id` - Get application details
- `PUT /api/applications/:id/status` - Update status (admin)
- `POST /api/applications/bulk-status` - Bulk update (admin)

### Interviews
- `POST /api/interviews` - Schedule interview (admin)
- `GET /api/interviews` - List all interviews (admin)
- `GET /api/interviews/my-interviews` - My interviews (applicant)
- `PUT /api/interviews/:id/outcome` - Update outcome (admin)
- `PUT /api/interviews/:id/reschedule` - Reschedule (admin)

### Admin
- `GET /api/admin/dashboard` - Dashboard analytics
- `GET /api/admin/users` - List all users (super admin)
- `PUT /api/admin/users/:id/status` - Update user status
- `DELETE /api/admin/users/:id` - Delete user
- `POST /api/admin/admins` - Create admin (super admin)
- `GET /api/admin/admins` - List admins
- `POST /api/admin/notifications/bulk` - Send bulk notifications

### Notifications
- `GET /api/notifications` - My notifications
- `GET /api/notifications/unread-count` - Unread count
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
