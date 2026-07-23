const { User, Job, Application, ApplicantProfile } = require('../models');
const sequelize = require('../config/database');

const run = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');

    const applicants = await User.findAll({
      where: { role: 'applicant' },
      include: [{ model: ApplicantProfile, as: 'applicantProfile' }]
    });

    if (applicants.length < 4) {
      console.error('Not enough applicant users found. Please run npm run seed first.');
      process.exit(1);
    }

    const jobs = await Job.findAll({
      where: { status: 'published' }
    });

    if (jobs.length < 4) {
      console.error('Not enough published jobs found. Please seed jobs first.');
      process.exit(1);
    }

    // List of cover letters for realistic presentation
    const coverLetters = [
      "Dear Hiring Team,\n\nI am thrilled to submit my application for this role. With my background in building responsive web applications and passion for clean code, I am confident I can bring immediate value to the engineering team. I look forward to discussing how my skills align with your goals.",
      "Hello HR Team,\n\nI am writing to express my strong interest in this position. I have a proven track record of managing cross-functional product designs and streamlining user flows. I am eager to apply my agile product experience to help drive user growth and retention.",
      "Dear Recruitment Team,\n\nI am writing to apply for this vacancy. My experience managing automated cloud infrastructures, CI/CD pipelines, and high-availability server setups aligns perfectly with the requirements. I am excited about the opportunity to optimize your infrastructure.",
      "To the Hiring Manager,\n\nI am very excited about the opening in your department. As a user-centered designer, I love creating pixel-perfect wireframes and prototyping seamless journeys. I would love to bring my design systems experience to your team."
    ];

    console.log('Adding 4 new applications in "applied" status...');

    for (let i = 0; i < 4; i++) {
      const applicant = applicants[i];
      const job = jobs[i % jobs.length];

      // Delete existing application if there is one to prevent uniqueness conflict
      await Application.destroy({
        where: {
          job_id: job.id,
          applicant_id: applicant.id
        }
      });

      const application = await Application.create({
        job_id: job.id,
        applicant_id: applicant.id,
        cover_letter: coverLetters[i],
        resume_url: applicant.applicantProfile?.resume_url || '/uploads/dummy_resume.pdf',
        status: 'applied',
        status_history: [{ status: 'applied', timestamp: new Date(), note: 'Application submitted for HR review' }],
        applied_at: new Date()
      });

      await job.increment('applications_count');

      console.log(`Successfully created application for applicant ${applicant.name} on job: "${job.title}"`);
    }

    console.log('🎉 Successfully added 4 new submitted applications for presentation!');
    process.exit(0);
  } catch (error) {
    console.error('Failed to add applications:', error);
    process.exit(1);
  }
};

run();
