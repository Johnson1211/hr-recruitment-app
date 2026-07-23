const BASE_URL = 'http://localhost:5000/api';

async function runVerification() {
  console.log('--- Starting Verification Script ---');
  
  let adminToken = '';
  let adminUser = null;
  let applicantToken = '';
  let applicantUser = null;
  let jobId = '';
  let application = null;
  
  // Helper to fetch JSON easily
  async function apiRequest(path, options = {}) {
    const url = `${BASE_URL}${path}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    const response = await fetch(url, {
      ...options,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    
    if (!response.ok) {
      const error = new Error(`Request failed with status ${response.status}`);
      error.status = response.status;
      error.data = data;
      throw error;
    }
    
    return data;
  }

  // 1. Admin Login
  try {
    console.log('Testing Admin Login...');
    const loginRes = await apiRequest('/auth/login', {
      method: 'POST',
      body: {
        email: 'admin@hr.com',
        password: 'admin123'
      }
    });
    adminToken = loginRes.accessToken;
    adminUser = loginRes.user;
    console.log('✅ Admin Login Successful.');
  } catch (error) {
    console.error('❌ Admin Login Failed:', error.data || error.message);
    process.exit(1);
  }

  // 2. Fetch Jobs to get an ID
  try {
    console.log('Testing Fetch Jobs...');
    let jobsRes = await apiRequest('/jobs');
    let jobs = jobsRes.jobs;
    if (!jobs || jobs.length === 0) {
      console.log('No jobs found. Creating a test job posting first...');
      const createJobRes = await apiRequest('/jobs', {
        method: 'POST',
        body: {
          title: 'Verify Test Developer',
          description: 'This is a test job description for programmatic testing.',
          status: 'published'
        },
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      });
      jobId = createJobRes.job.id;
      console.log(`✅ Test job created successfully. ID: ${jobId}`);
    } else {
      jobId = jobs[0].id;
      console.log(`✅ Jobs fetched successfully. Using job ID: ${jobId}`);
    }
  } catch (error) {
    console.error('❌ Fetch Jobs Failed:', error.data || error.message);
    process.exit(1);
  }

  // 3. Create an Applicant and log in
  const randomEmail = `test_applicant_${Math.floor(Math.random() * 100000)}@example.com`;
  try {
    console.log(`Registering Applicant: ${randomEmail}...`);
    const registerRes = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: 'Verify Applicant',
        email: randomEmail,
        password: 'password123',
        phone: '1234567890'
      }
    });
    applicantToken = registerRes.accessToken;
    applicantUser = registerRes.user;
    console.log('✅ Applicant Registered Successfully.');
  } catch (error) {
    console.error('❌ Applicant Registration Failed:', error.data || error.message);
    process.exit(1);
  }

  // 4. Submit Job Application (Candidate)
  try {
    console.log('Testing Job Application submission...');
    const appRes = await apiRequest('/applications', {
      method: 'POST',
      body: {
        job_id: jobId,
        cover_letter: 'This is my test cover letter for validation.'
      },
      headers: {
        Authorization: `Bearer ${applicantToken}`
      }
    });
    application = appRes.application;
    console.log(`✅ Job Application submitted successfully. Application ID: ${application.id}`);
  } catch (error) {
    console.error('❌ Job Application Submission Failed:', error.data || error.message);
    process.exit(1);
  }

  // 5. Update Application Status to Shortlisted (Admin) - tests Notification type enum fix
  try {
    console.log(`Updating Application ${application.id} status to shortlisted...`);
    const statusRes = await apiRequest(`/applications/${application.id}/status`, {
      method: 'PUT',
      body: {
        status: 'shortlisted',
        notes: 'Good candidate'
      },
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });
    console.log('✅ Application status updated to shortlisted. (Notification Enum check passed!)');
  } catch (error) {
    console.error('❌ Application Status Update Failed:', error.data || error.message);
    process.exit(1);
  }

  // 6. Schedule Interview (Admin) - tests Interviewer ID presence
  try {
    console.log(`Scheduling interview for Application ${application.id}...`);
    const interviewRes = await apiRequest('/interviews', {
      method: 'POST',
      body: {
        application_id: application.id,
        scheduled_date: '2026-08-01',
        scheduled_time: '14:00',
        mode: 'video_call',
        location_or_link: 'http://zoom.link',
        interviewer_id: adminUser.id
      },
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });
    console.log(`✅ Interview scheduled successfully. ID: ${interviewRes.interview.id}`);
  } catch (error) {
    console.error('❌ Interview Scheduling Failed:', error.data || error.message);
    process.exit(1);
  }

  // 7. Request Password Reset (Admin/Public) - tests forgot-password
  try {
    console.log('Testing Forgot Password endpoint...');
    const fpRes = await apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: {
        email: 'admin@hr.com'
      }
    });
    console.log('✅ Forgot password link requested successfully.');
  } catch (error) {
    console.error('❌ Forgot Password Failed:', error.data || error.message);
    process.exit(1);
  }

  // 7b. Test user role update (Admin)
  try {
    console.log(`Changing Applicant ${applicantUser.id} role to admin...`);
    const roleRes = await apiRequest(`/admin/users/${applicantUser.id}/role`, {
      method: 'PUT',
      body: {
        role: 'admin',
        permission_level: 'hr_staff'
      },
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });
    console.log('✅ User role successfully changed to admin.');
  } catch (error) {
    console.error('❌ User Role Update Failed:', error.data || error.message);
    process.exit(1);
  }

  // 7c. Test user password change (Admin)
  try {
    console.log(`Resetting password for User ${applicantUser.id}...`);
    const passwordRes = await apiRequest(`/admin/users/${applicantUser.id}/password`, {
      method: 'PUT',
      body: {
        password: 'newsecurepassword123'
      },
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });
    console.log('✅ User password successfully reset.');
  } catch (error) {
    console.error('❌ User Password Reset Failed:', error.data || error.message);
    process.exit(1);
  }

  // 8. Create Job Posting with empty optional salary fields (Admin)
  try {
    console.log('Testing Job Creation with empty salary fields...');
    const createJobRes = await apiRequest('/jobs', {
      method: 'POST',
      body: {
        title: 'Verification Developer',
        description: 'This is a test job description for programmatic testing.',
        status: 'draft'
      },
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });
    console.log(`✅ Job created successfully with empty salary fields. ID: ${createJobRes.job.id}`);
  } catch (error) {
    console.error('❌ Job Creation Failed:', error.data || error.message);
    process.exit(1);
  }

  console.log('🎉 --- ALL VERIFICATION TESTS PASSED SUCCESSFULLY! ---');
}

runVerification();
