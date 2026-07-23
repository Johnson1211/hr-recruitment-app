const { User, Job } = require('../models');
const sequelize = require('../config/database');

const realJobs = [
  {
    title: 'Senior Frontend Engineer (React/TypeScript)',
    description: 'We are seeking a senior frontend developer who is passionate about creating clean, scalable user interfaces. You will collaborate closely with UX designers and backend engineers to build a seamless experience.',
    requirements: '5+ years experience with React, TypeScript, and state management systems (e.g. Redux, Zustand). Proficient in responsive designs, TailwindCSS, and testing suites like Jest.',
    responsibilities: 'Build reusable UI modules; Optimize web page speeds; Collaborate with backend teams to integrate RESTful endpoints; Mentor junior devs.',
    department: 'Engineering',
    location: 'Remote (US/Canada)',
    salary_min: 130000.00,
    salary_max: 175000.00,
    employment_type: 'full_time',
    experience_level: 'senior',
    skills_required: ['React', 'TypeScript', 'Zustand', 'CSS']
  },
  {
    title: 'Backend Engineer (Node.js & Postgres)',
    description: 'Join our core platform group to construct scalable APIs, manage relational database designs, and scale server response layers. High autonomy and fast execution speed.',
    requirements: '3+ years experience with Node.js, Express, Sequelize/TypeORM, and PostgreSQL. Familiarity with Docker and AWS ecosystem is a strong plus.',
    responsibilities: 'Design and develop backend REST APIs; Optimize database query speeds; Configure caching layers with Redis; Maintain CI/CD pipelines.',
    department: 'Engineering',
    location: 'New York, NY',
    salary_min: 110000.00,
    salary_max: 155000.00,
    employment_type: 'full_time',
    experience_level: 'mid',
    skills_required: ['Node.js', 'Express', 'PostgreSQL', 'Sequelize']
  },
  {
    title: 'Growth Product Manager',
    description: 'We are looking for a data-driven Product Manager to lead user acquisition, onboarding, and monetization experiments. You will define the roadmap and work with engineers and designers.',
    requirements: '3+ years product management experience at a fast-growing startup. Expert in user behavior analytics, A/B testing, and agile methodologies.',
    responsibilities: 'Prioritize feature backlogs; Define user flow hypotheses; Coordinate product launches; Analyze funnel metrics.',
    department: 'Product Management',
    location: 'San Francisco, CA',
    salary_min: 120000.00,
    salary_max: 160000.00,
    employment_type: 'full_time',
    experience_level: 'mid',
    skills_required: ['Product Management', 'A/B Testing', 'Agile']
  },
  {
    title: 'UX/UI Designer',
    description: 'We are seeking a creative designer to craft stunning user journeys and dynamic layouts. You will take ideas from napkin wireframes to pixel-perfect high-fidelity designs.',
    requirements: '2+ years experience in product design, building user-centered wireframes and design systems in Figma. Strong portfolio demonstrating web/mobile interface design.',
    responsibilities: 'Create user flow wireframes; Build responsive component systems; Gather user feedback; Conduct designer handoffs.',
    department: 'Creative & Design',
    location: 'Remote',
    salary_min: 80000.00,
    salary_max: 115000.00,
    employment_type: 'full_time',
    experience_level: 'mid',
    skills_required: ['Figma', 'UI/UX Design', 'Wireframing']
  },
  {
    title: 'Data Analyst',
    description: 'Help us make smarter decisions. You will analyze complex datasets, build executive dashboards, and extract insights to drive company strategy.',
    requirements: '2+ years working in analytics. Advanced SQL skills, familiarity with Python (Pandas), and BI tools (e.g. Tableau, Looker). Strong communication skills.',
    responsibilities: 'Build automated reporting metrics; Formulate analytics models; Translate database insights into business reports.',
    department: 'Analytics',
    location: 'Boston, MA',
    salary_min: 85000.00,
    salary_max: 115000.00,
    employment_type: 'full_time',
    experience_level: 'mid',
    skills_required: ['SQL', 'Python', 'Tableau', 'Excel']
  },
  {
    title: 'DevOps & Infrastructure Engineer',
    description: 'Architect stable, secure, and automated cloud computing setups. You will maintain hosting servers, container orchestrations, and deployment security.',
    requirements: '4+ years in cloud infrastructure roles. Expert knowledge of AWS (ECS, RDS, S3), Docker, Terraform, and CI/CD tools (Github Actions/Jenkins).',
    responsibilities: 'Manage cloud infrastructures; Automate deploy setups; Monitor server health metrics; Implement firewalls and keys security.',
    department: 'Engineering',
    location: 'Seattle, WA',
    salary_min: 140000.00,
    salary_max: 185000.00,
    employment_type: 'full_time',
    experience_level: 'senior',
    skills_required: ['AWS', 'Docker', 'Terraform', 'CI/CD']
  },
  {
    title: 'HR Operations Specialist',
    description: 'Support employee lifecycle processes, from applicant hiring coordination to internal policies management. You will maintain onboarding portals and benefits policies.',
    requirements: '1-3 years experience in HR roles. Friendly communicator with knowledge of employment laws and payroll structures.',
    responsibilities: 'Conduct onboarding meetings; Manage database files; Answer employee questions; Coordinate hiring schedules.',
    department: 'People & Operations',
    location: 'Chicago, IL',
    salary_min: 60000.00,
    salary_max: 85000.00,
    employment_type: 'full_time',
    experience_level: 'entry',
    skills_required: ['HR', 'Communication', 'Onboarding']
  },
  {
    title: 'Digital Marketing Lead',
    description: 'Construct and optimize marketing campaigns across Google, Meta, and SEO channels. You will lead search engine rankings and paid advertising budgets.',
    requirements: '4+ years running SEO strategy and paid ad campaigns. Highly analytical and comfortable managing budgets.',
    responsibilities: 'Manage ad campaign structures; Build SEO keyword plans; Coordinate content calendars; Optimize return on spend (ROAS).',
    department: 'Growth & Marketing',
    location: 'Los Angeles, CA',
    salary_min: 95000.00,
    salary_max: 130000.00,
    employment_type: 'full_time',
    experience_level: 'lead',
    skills_required: ['SEO', 'Google Ads', 'Marketing Analytics']
  },
  {
    title: 'QA Automation Engineer',
    description: 'Design comprehensive end-to-end testing scripts. You will establish automation suites to detect bugs, validate features, and monitor visual elements.',
    requirements: '3+ years experience in QA roles. Proficiency in writing automated test scripts with Playwright, Cypress, or Selenium.',
    responsibilities: 'Write integration test scripts; Build visual regression checks; Log bug reports; Maintain test execution configurations.',
    department: 'Quality Assurance',
    location: 'Remote',
    salary_min: 90000.00,
    salary_max: 130000.00,
    employment_type: 'full_time',
    experience_level: 'mid',
    skills_required: ['Playwright', 'Cypress', 'QA Automation']
  },
  {
    title: 'Customer Success Specialist',
    description: 'Support enterprise client relationships, helping users navigate portals, debug settings, and reach their business goals. Passionate about solving client problems.',
    requirements: '1-2 years experience in client service or technical support roles. Great writing skills and high empathy.',
    responsibilities: 'Manage client help tickets; Conduct product walkthroughs; Create support documentation; Escalate critical software bugs.',
    department: 'Customer Operations',
    location: 'Austin, TX',
    salary_min: 55000.00,
    salary_max: 75000.00,
    employment_type: 'full_time',
    experience_level: 'entry',
    skills_required: ['Customer Success', 'Intercom', 'Technical Support']
  }
];

const seedRealJobs = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');

    // Delete any old jobs to have exactly 10
    console.log('Removing old job listings...');
    await Job.destroy({ where: {} });

    const superAdmin = await User.findOne({ where: { email: 'admin@hr.com' } });
    if (!superAdmin) {
      console.error('Super admin account (admin@hr.com) not found. Run seed script first.');
      process.exit(1);
    }

    console.log(`Seeding 10 real jobs posted by: ${superAdmin.name}`);
    for (const job of realJobs) {
      await Job.create({
        ...job,
        posted_by: superAdmin.id,
        status: 'published',
        views_count: 0,
        applications_count: 0
      });
      console.log(`Created Job: ${job.title}`);
    }

    console.log('🎉 Successfully seeded 10 professional real job listings!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding real jobs failed:', error);
    process.exit(1);
  }
};

seedRealJobs();
