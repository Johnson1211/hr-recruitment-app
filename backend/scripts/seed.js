const bcrypt = require('bcryptjs');
const { User, AdminProfile, ApplicantProfile, Job, Application, Interview, Notification } = require('../models');
const sequelize = require('../config/database');

const seed = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('Database cleared.');

    // Create super admin
    const adminPassword = await bcrypt.hash('admin123', 12);
    const superAdmin = await User.create({
      name: 'Jane Doe',
      email: 'admin@hr.com',
      password_hash: adminPassword,
      phone: '+1-555-0100',
      role: 'admin',
      email_verified: true
    });
    await AdminProfile.create({
      user_id: superAdmin.id,
      permission_level: 'super_admin',
      department: 'Human Resources',
      can_manage_users: true
    });

    // Create HR staff
    const hrPassword = await bcrypt.hash('hr123', 12);
    const hrStaff = await User.create({
      name: 'John Smith',
      email: 'hr@hr.com',
      password_hash: hrPassword,
      phone: '+1-555-0101',
      role: 'admin',
      email_verified: true
    });
    await AdminProfile.create({
      user_id: hrStaff.id,
      permission_level: 'hr_staff',
      department: 'Recruitment'
    });

    // Create applicants
    const applicantPassword = await bcrypt.hash('password123', 12);
    const applicants = [];
    const applicantData = [
      { name: 'Alex Smith', email: 'alex@example.com', skills: ['React', 'Node.js', 'TypeScript'], education: [{ degree: 'BS Computer Science', school: 'MIT', year: 2020 }], experience: [{ title: 'Frontend Dev', company: 'TechCorp', years: 3 }] },
      { name: 'Maria Johnson', email: 'maria@example.com', skills: ['Product Management', 'Agile', 'Data Analysis'], education: [{ degree: 'MBA', school: 'Stanford', year: 2019 }], experience: [{ title: 'PM', company: 'StartupX', years: 4 }] },
      { name: 'Robert Chen', email: 'robert@example.com', skills: ['AWS', 'Docker', 'Kubernetes'], education: [{ degree: 'MS CS', school: 'CMU', year: 2021 }], experience: [{ title: 'DevOps', company: 'CloudSys', years: 2 }] },
      { name: 'Emily Wilson', email: 'emily@example.com', skills: ['Figma', 'UI/UX', 'Prototyping'], education: [{ degree: 'BFA Design', school: 'RISD', year: 2020 }], experience: [{ title: 'UX Designer', company: 'DesignStudio', years: 3 }] },
      { name: 'David Park', email: 'david@example.com', skills: ['Python', 'Machine Learning', 'SQL'], education: [{ degree: 'PhD CS', school: 'Berkeley', year: 2022 }], experience: [{ title: 'Data Scientist', company: 'DataCorp', years: 1 }] },
      { name: 'Sarah Lee', email: 'sarah@example.com', skills: ['Sales', 'CRM', 'Negotiation'], education: [{ degree: 'BA Business', school: 'NYU', year: 2018 }], experience: [{ title: 'Sales Rep', company: 'SalesForce', years: 5 }] },
      { name: 'Michael Brown', email: 'michael@example.com', skills: ['Java', 'Spring Boot', 'Microservices'], education: [{ degree: 'BS CS', school: 'Georgia Tech', year: 2019 }], experience: [{ title: 'Backend Dev', company: 'FinTech', years: 4 }] },
      { name: 'Lisa Wang', email: 'lisa@example.com', skills: ['Marketing', 'SEO', 'Content Strategy'], education: [{ degree: 'BA Marketing', school: 'USC', year: 2020 }], experience: [{ title: 'Marketing Manager', company: 'BrandCo', years: 3 }] }
    ];

    for (const data of applicantData) {
      const user = await User.create({
        name: data.name,
        email: data.email,
        password_hash: applicantPassword,
        role: 'applicant',
        email_verified: true
      });
      await ApplicantProfile.create({
        user_id: user.id,
        skills: data.skills,
        education: data.education,
        experience: data.experience,
        bio: `Experienced professional with expertise in ${data.skills.join(', ')}.`
      });
      applicants.push(user);
    }

    // Create jobs
    const jobs = [];
    const jobData = [
      { title: 'Senior Frontend Developer', description: 'We are looking for an experienced Frontend Developer...', requirements: '5+ years React, TypeScript, Node.js', department: 'Engineering', location: 'San Francisco, CA', salary_min: 120000, salary_max: 180000, employment_type: 'full_time', experience_level: 'senior', skills_required: ['React', 'TypeScript', 'Node.js'] },
      { title: 'Product Manager', description: 'Lead product development...', requirements: '3+ years PM experience, Agile', department: 'Product', location: 'New York, NY', salary_min: 110000, salary_max: 160000, employment_type: 'full_time', experience_level: 'mid', skills_required: ['Product Management', 'Agile'] },
      { title: 'DevOps Engineer', description: 'Manage cloud infrastructure...', requirements: 'AWS, Docker, Kubernetes', department: 'Engineering', location: 'Remote', salary_min: 100000, salary_max: 150000, employment_type: 'full_time', experience_level: 'mid', skills_required: ['AWS', 'Docker', 'Kubernetes'] },
      { title: 'UX Designer', description: 'Design user experiences...', requirements: 'Figma, UI/UX, Prototyping', department: 'Design', location: 'Austin, TX', salary_min: 90000, salary_max: 130000, employment_type: 'full_time', experience_level: 'mid', skills_required: ['Figma', 'UI/UX'] },
      { title: 'Data Scientist', description: 'Analyze data and build models...', requirements: 'Python, ML, SQL', department: 'Engineering', location: 'Seattle, WA', salary_min: 130000, salary_max: 190000, employment_type: 'full_time', experience_level: 'senior', skills_required: ['Python', 'Machine Learning'] },
      { title: 'Sales Representative', description: 'Drive sales growth...', requirements: 'Sales experience, CRM', department: 'Sales', location: 'Chicago, IL', salary_min: 60000, salary_max: 100000, employment_type: 'full_time', experience_level: 'entry', skills_required: ['Sales', 'CRM'] },
      { title: 'Backend Developer', description: 'Build scalable APIs...', requirements: 'Java, Spring Boot', department: 'Engineering', location: 'Boston, MA', salary_min: 110000, salary_max: 160000, employment_type: 'full_time', experience_level: 'mid', skills_required: ['Java', 'Spring Boot'] },
      { title: 'Marketing Manager', description: 'Lead marketing campaigns...', requirements: 'Marketing experience', department: 'Marketing', location: 'Los Angeles, CA', salary_min: 85000, salary_max: 120000, employment_type: 'full_time', experience_level: 'mid', skills_required: ['Marketing', 'SEO'] },
      { title: 'HR Coordinator', description: 'Support HR operations...', requirements: 'HR experience', department: 'HR', location: 'San Francisco, CA', salary_min: 55000, salary_max: 75000, employment_type: 'full_time', experience_level: 'entry', skills_required: ['HR', 'Communication'] },
      { title: 'Full Stack Developer', description: 'End-to-end development...', requirements: 'React, Node.js, PostgreSQL', department: 'Engineering', location: 'Remote', salary_min: 100000, salary_max: 150000, employment_type: 'full_time', experience_level: 'mid', skills_required: ['React', 'Node.js', 'PostgreSQL'] }
    ];

    for (const data of jobData) {
      const job = await Job.create({
        ...data,
        posted_by: superAdmin.id,
        status: 'published',
        views_count: Math.floor(Math.random() * 500),
        applications_count: 0
      });
      jobs.push(job);
    }

    // Create applications with various statuses
    const statuses = ['applied', 'under_review', 'shortlisted', 'interview_scheduled', 'interview_completed', 'hired', 'rejected'];
    const statusWeights = [0.2, 0.25, 0.15, 0.1, 0.05, 0.05, 0.2];

    for (let i = 0; i < 48; i++) {
      const applicant = applicants[i % applicants.length];
      const job = jobs[i % jobs.length];

      const rand = Math.random();
      let cumulative = 0;
      let status = statuses[0];
      for (let j = 0; j < statuses.length; j++) {
        cumulative += statusWeights[j];
        if (rand <= cumulative) {
          status = statuses[j];
          break;
        }
      }

      const application = await Application.create({
        job_id: job.id,
        applicant_id: applicant.id,
        cover_letter: `I am excited to apply for the ${job.title} position...`,
        status,
        status_history: [{ status, timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), note: 'Initial status' }],
        applied_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
      });

      await job.increment('applications_count');

      if (['shortlisted', 'interview_scheduled', 'interview_completed', 'hired'].includes(status)) {
        const interviewer = Math.random() > 0.5 ? superAdmin : hrStaff;
        const interviewDate = new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000);

        await Interview.create({
          application_id: application.id,
          scheduled_date: interviewDate.toISOString().split('T')[0],
          scheduled_time: `${9 + Math.floor(Math.random() * 8)}:00`,
          mode: Math.random() > 0.5 ? 'video_call' : 'in_person',
          location_or_link: Math.random() > 0.5 ? 'https://zoom.us/j/123456' : 'Office Room 301',
          interviewer_id: interviewer.id,
          outcome: status === 'interview_scheduled' ? 'pending' : (status === 'hired' ? 'passed' : 'pending'),
          notes: 'Candidate shows strong potential.',
          rating: status === 'hired' ? 4.5 : null
        });
      }
    }

    for (const applicant of applicants.slice(0, 4)) {
      await Notification.create({
        user_id: applicant.id,
        title: 'Welcome to TalentFlow',
        message: 'Your account has been created successfully. Start exploring jobs!',
        type: 'general',
        read_status: true,
        read_at: new Date()
      });
    }

    console.log('Seed data created successfully!');
    console.log('Login credentials:');
    console.log('  Super Admin: admin@hr.com / admin123');
    console.log('  HR Staff: hr@hr.com / hr123');
    console.log('  Applicants: alex@example.com / password123 (and others)');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seed();
