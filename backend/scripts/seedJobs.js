/**
 * Seed script: inserts 20 real job listings via the admin API
 * Run: node backend/scripts/seedJobs.js
 */

const http = require('http');

const BASE_HOST = 'localhost';
const BASE_PORT = 5000;
const BASE_PATH = '/api';

function request(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : '';
    const options = {
      hostname: BASE_HOST,
      port: BASE_PORT,
      path: BASE_PATH + path,
      method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 400) reject(parsed);
          else resolve(parsed);
        } catch { reject(data); }
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

const ADMIN_CREDENTIALS = {
  email: 'admin@hr.com',
  password: 'admin123',
};


const JOBS = [
  {
    title: 'Senior Frontend Engineer',
    department: 'Engineering',
    location: 'Remote',
    description: `We are looking for a Senior Frontend Engineer to join our growing product team. You will design and implement user-facing features for our core SaaS platform used by thousands of businesses worldwide.\n\nYou will collaborate closely with product managers, UX designers, and backend engineers to deliver polished, performant web experiences.`,
    requirements: `• 5+ years of experience with React.js or Vue.js\n• Deep understanding of HTML5, CSS3, and browser APIs\n• Experience with state management (Redux, Zustand, or Pinia)\n• Familiarity with REST APIs and GraphQL\n• Strong eye for UI detail and pixel-perfect implementation`,
    responsibilities: `• Build and maintain responsive, accessible React components\n• Lead code reviews and establish frontend best practices\n• Collaborate with design to implement high-fidelity prototypes\n• Optimize applications for maximum speed and scalability`,
    employment_type: 'full_time',
    experience_level: 'senior',
    salary_min: 95000,
    salary_max: 130000,
    skills_required: ['React', 'TypeScript', 'CSS', 'GraphQL', 'Jest'],
    status: 'published',
  },
  {
    title: 'Backend Software Engineer (Node.js)',
    department: 'Engineering',
    location: 'Lagos, Nigeria',
    description: `Join our backend engineering team to build scalable, high-performance APIs and microservices that power our global recruitment platform. You'll work in a fast-paced environment tackling complex distributed systems challenges.`,
    requirements: `• 4+ years of Node.js / Express development experience\n• Proficient with PostgreSQL and Redis\n• Experience with REST and gRPC services\n• Familiarity with Docker and Kubernetes\n• Understanding of software design patterns`,
    responsibilities: `• Design and implement RESTful APIs consumed by web and mobile clients\n• Optimize database queries and indexing strategies\n• Write thorough unit and integration tests\n• Participate in on-call rotation for production systems`,
    employment_type: 'full_time',
    experience_level: 'mid',
    salary_min: 75000,
    salary_max: 105000,
    skills_required: ['Node.js', 'PostgreSQL', 'Docker', 'Redis', 'Jest'],
    status: 'published',
  },
  {
    title: 'Product Designer (UI/UX)',
    department: 'Design',
    location: 'Abuja, Nigeria',
    description: `We are hiring a talented Product Designer to craft intuitive and beautiful experiences across our recruitment and HR products. You will be responsible for the full design lifecycle — from user research to polished prototypes and handoffs.`,
    requirements: `• 3+ years of UX/UI design for digital products\n• Expert in Figma or Sketch\n• Portfolio demonstrating strong visual and interaction design\n• Experience conducting user research and usability testing\n• Knowledge of design systems and component libraries`,
    responsibilities: `• Own the design of core product features end-to-end\n• Conduct user interviews, card sorts, and usability tests\n• Build and maintain a scalable design system\n• Work closely with frontend engineers during implementation`,
    employment_type: 'full_time',
    experience_level: 'mid',
    salary_min: 60000,
    salary_max: 85000,
    skills_required: ['Figma', 'Prototyping', 'User Research', 'Design Systems', 'Accessibility'],
    status: 'published',
  },
  {
    title: 'Data Scientist',
    department: 'Analytics',
    location: 'Remote',
    description: `We are looking for a Data Scientist to extract insights from our large recruiting datasets and build predictive models that improve candidate matching, reduce time-to-hire, and surface actionable hiring trends.`,
    requirements: `• 3+ years of experience in data science or ML engineering\n• Proficient in Python (pandas, scikit-learn, PyTorch or TensorFlow)\n• Strong understanding of statistics and machine learning algorithms\n• Experience with SQL and large-scale data processing (Spark, BigQuery)\n• Excellent communication skills to present findings to non-technical stakeholders`,
    responsibilities: `• Build, train, and evaluate machine learning models for candidate ranking\n• Analyse hiring funnel data and produce weekly insights reports\n• Partner with product teams to embed ML features into the platform\n• Maintain data pipelines and feature engineering workflows`,
    employment_type: 'full_time',
    experience_level: 'senior',
    salary_min: 100000,
    salary_max: 140000,
    skills_required: ['Python', 'Machine Learning', 'SQL', 'TensorFlow', 'BigQuery'],
    status: 'published',
  },
  {
    title: 'DevOps Engineer',
    department: 'Infrastructure',
    location: 'Remote',
    description: `We are seeking a DevOps Engineer to manage and evolve our cloud infrastructure on AWS, automate CI/CD pipelines, and ensure high availability of our production services. You'll play a key role in our reliability engineering culture.`,
    requirements: `• 4+ years of DevOps or SRE experience\n• Hands-on expertise with AWS (ECS, RDS, S3, Lambda, CloudFront)\n• Strong experience with Terraform or Pulumi for infrastructure as code\n• CI/CD pipeline management with GitHub Actions or Jenkins\n• Experience with Kubernetes and Helm charts`,
    responsibilities: `• Design and manage multi-region AWS infrastructure\n• Build and maintain automated CI/CD pipelines for microservices\n• Define SLOs and implement monitoring with Datadog or Grafana\n• Lead incident response and post-mortem processes`,
    employment_type: 'full_time',
    experience_level: 'senior',
    salary_min: 90000,
    salary_max: 125000,
    skills_required: ['AWS', 'Terraform', 'Kubernetes', 'Docker', 'CI/CD'],
    status: 'published',
  },
  {
    title: 'HR Business Partner',
    department: 'Human Resources',
    location: 'Lagos, Nigeria',
    description: `We are hiring an HR Business Partner to support our growing Nigerian operations. You will partner with leadership and managers to implement people strategies, drive employee engagement, and ensure compliance with local labour laws.`,
    requirements: `• 5+ years of HR generalist or HRBP experience\n• In-depth knowledge of Nigerian labour law and employment regulations\n• Experience with performance management frameworks\n• Strong stakeholder management and influencing skills\n• CIPM, SHRM-CP, or equivalent HR certification preferred`,
    responsibilities: `• Act as a trusted advisor to managers and senior leadership on people matters\n• Lead talent acquisition partnerships for business-critical roles\n• Design and implement employee engagement and retention programs\n• Oversee onboarding, performance cycles, and succession planning`,
    employment_type: 'full_time',
    experience_level: 'senior',
    salary_min: 55000,
    salary_max: 75000,
    skills_required: ['HR Strategy', 'Labour Law', 'Performance Management', 'Employee Relations', 'HRIS'],
    status: 'published',
  },
  {
    title: 'Recruitment Coordinator',
    department: 'Human Resources',
    location: 'Port Harcourt, Nigeria',
    description: `We are looking for a detail-oriented Recruitment Coordinator to support our talent acquisition team with scheduling interviews, coordinating candidate logistics, maintaining our ATS, and delivering an excellent candidate experience.`,
    requirements: `• 1–3 years of experience in recruitment coordination or HR administration\n• Proficiency with ATS platforms (Greenhouse, Lever, or similar)\n• Excellent written and verbal communication skills\n• Strong organisational and multi-tasking abilities\n• Bachelor's degree in HR, Business Administration, or related field`,
    responsibilities: `• Schedule and coordinate interviews across multiple time zones\n• Maintain accurate candidate records in the ATS\n• Draft and send offer letters and onboarding documentation\n• Provide regular hiring metrics reports to the Recruitment Manager`,
    employment_type: 'full_time',
    experience_level: 'entry',
    salary_min: 28000,
    salary_max: 42000,
    skills_required: ['ATS Management', 'Scheduling', 'Communication', 'Microsoft Office', 'Reporting'],
    status: 'published',
  },
  {
    title: 'Financial Analyst',
    department: 'Finance',
    location: 'Lagos, Nigeria',
    description: `We are looking for a Financial Analyst to join our Finance team. You will support financial planning and analysis, produce monthly management reports, and provide data-driven insights to guide strategic business decisions.`,
    requirements: `• 3+ years of financial analysis or FP&A experience\n• Advanced Microsoft Excel and financial modelling skills\n• Experience with ERP systems (SAP, Oracle, or NetSuite)\n• Understanding of IFRS accounting standards\n• CFA or ACCA qualification (or in progress) preferred`,
    responsibilities: `• Build and maintain financial models and scenario analyses\n• Prepare monthly, quarterly, and annual management accounts\n• Partner with business units to develop annual budgets and forecasts\n• Identify variances and present findings to CFO`,
    employment_type: 'full_time',
    experience_level: 'mid',
    salary_min: 50000,
    salary_max: 70000,
    skills_required: ['Financial Modelling', 'Excel', 'FP&A', 'SAP', 'IFRS'],
    status: 'published',
  },
  {
    title: 'Cybersecurity Analyst',
    department: 'IT & Security',
    location: 'Remote',
    description: `We are seeking a Cybersecurity Analyst to protect our platform and customer data from threats. You will monitor security events, conduct vulnerability assessments, and help build our security-first engineering culture.`,
    requirements: `• 3+ years of experience in information security or cybersecurity\n• Proficiency with SIEM tools (Splunk, QRadar, or Microsoft Sentinel)\n• Experience with penetration testing and vulnerability management\n• Knowledge of ISO 27001, NIST, or SOC 2 frameworks\n• CompTIA Security+, CEH, or CISSP certification preferred`,
    responsibilities: `• Monitor security alerts and respond to incidents in real time\n• Conduct regular vulnerability scans and coordinate remediation\n• Maintain security documentation and risk registers\n• Deliver security awareness training across the business`,
    employment_type: 'full_time',
    experience_level: 'mid',
    salary_min: 70000,
    salary_max: 95000,
    skills_required: ['SIEM', 'Penetration Testing', 'ISO 27001', 'Incident Response', 'CISSP'],
    status: 'published',
  },
  {
    title: 'Content Marketing Manager',
    department: 'Marketing',
    location: 'Remote',
    description: `We are hiring a Content Marketing Manager to lead our content strategy and grow organic traffic to our platform. You will produce high-quality articles, whitepapers, case studies, and social content that position WorkNest as the go-to HR platform in Africa.`,
    requirements: `• 4+ years of B2B content marketing experience\n• Exceptional writing and editing skills in English\n• SEO expertise using tools such as Ahrefs, SEMrush, or Moz\n• Experience with HubSpot or similar marketing automation platforms\n• Ability to manage freelance writers and external agencies`,
    responsibilities: `• Develop and execute a monthly content calendar aligned with marketing goals\n• Write and edit long-form articles, landing pages, and email campaigns\n• Track content performance and iterate based on analytics\n• Collaborate with the demand generation team on lead nurture campaigns`,
    employment_type: 'full_time',
    experience_level: 'mid',
    salary_min: 55000,
    salary_max: 75000,
    skills_required: ['Content Strategy', 'SEO', 'HubSpot', 'Copywriting', 'Analytics'],
    status: 'published',
  },
  {
    title: 'Mobile Developer (React Native)',
    department: 'Engineering',
    location: 'Remote',
    description: `We are looking for a talented React Native developer to build and maintain our candidate-facing mobile applications for iOS and Android. You will work alongside our web frontend team to deliver seamless cross-platform experiences.`,
    requirements: `• 3+ years of React Native development experience\n• Published apps on the App Store and Google Play\n• Proficiency in TypeScript and React hooks\n• Experience integrating REST APIs and push notifications\n• Knowledge of native modules and performance profiling tools`,
    responsibilities: `• Build new features and fix bugs across iOS and Android apps\n• Implement push notification flows and deep linking\n• Work with designers to translate Figma specs to pixel-perfect mobile UI\n• Write unit and end-to-end tests using Detox or Maestro`,
    employment_type: 'full_time',
    experience_level: 'mid',
    salary_min: 80000,
    salary_max: 110000,
    skills_required: ['React Native', 'TypeScript', 'iOS', 'Android', 'Redux'],
    status: 'published',
  },
  {
    title: 'Customer Success Manager',
    department: 'Customer Success',
    location: 'Lagos, Nigeria',
    description: `We are hiring a Customer Success Manager to own relationships with our enterprise HR clients, drive platform adoption, reduce churn, and identify expansion revenue opportunities. This is a high-impact, client-facing role.`,
    requirements: `• 4+ years of customer success or account management in a SaaS company\n• Track record of managing enterprise accounts with ARR $500K+\n• Strong analytical skills — comfortable with dashboards and retention metrics\n• Excellent presentation and communication skills\n• Familiarity with Salesforce or similar CRM platforms`,
    responsibilities: `• Own a portfolio of 20–30 enterprise HR clients\n• Conduct monthly and quarterly business reviews\n• Identify at-risk accounts and execute save plays\n• Partner with Sales for upsell and expansion opportunities`,
    employment_type: 'full_time',
    experience_level: 'senior',
    salary_min: 70000,
    salary_max: 95000,
    skills_required: ['Account Management', 'SaaS', 'Salesforce', 'Churn Reduction', 'QBR'],
    status: 'published',
  },
  {
    title: 'Machine Learning Engineer',
    department: 'Engineering',
    location: 'Remote',
    description: `We are looking for a Machine Learning Engineer to join our AI team and help build the intelligent matching engine at the heart of our platform. You will design, train, and deploy models that rank candidates and predict hiring success.`,
    requirements: `• 4+ years of ML engineering experience in production environments\n• Strong Python skills — PyTorch, TensorFlow, or JAX\n• Experience with NLP and embedding models (BERT, sentence-transformers)\n• MLOps experience: model versioning, A/B testing, feature stores\n• Background in information retrieval or recommender systems preferred`,
    responsibilities: `• Build and deploy candidate-job matching models at scale\n• Design feature pipelines using Airflow and dbt\n• Run A/B tests to measure model impact on time-to-hire\n• Maintain ML monitoring dashboards and retrain pipelines`,
    employment_type: 'full_time',
    experience_level: 'senior',
    salary_min: 110000,
    salary_max: 150000,
    skills_required: ['Python', 'PyTorch', 'NLP', 'MLOps', 'Airflow'],
    status: 'published',
  },
  {
    title: 'Sales Development Representative',
    department: 'Sales',
    location: 'Abuja, Nigeria',
    description: `We are growing our sales team and looking for a motivated Sales Development Representative (SDR) to generate qualified leads and book discovery calls for our Account Executive team. You will be the first point of contact for prospective HR customers.`,
    requirements: `• 1–2 years of B2B sales or SDR experience\n• Excellent verbal and written communication skills\n• Experience using LinkedIn Sales Navigator and Outreach.io\n• Goal-oriented, self-motivated, and resilient\n• Interest in HR technology and the future of work`,
    responsibilities: `• Research and prospect target accounts in the HR and TA space\n• Execute personalised outreach sequences via email, LinkedIn, and phone\n• Qualify inbound leads and route them to the appropriate AE\n• Log all activities in Salesforce and maintain pipeline hygiene`,
    employment_type: 'full_time',
    experience_level: 'entry',
    salary_min: 30000,
    salary_max: 45000,
    skills_required: ['B2B Sales', 'LinkedIn Sales Navigator', 'Salesforce', 'Cold Outreach', 'SaaS'],
    status: 'published',
  },
  {
    title: 'Legal Counsel (Employment Law)',
    department: 'Legal',
    location: 'Lagos, Nigeria',
    description: `We are seeking an experienced Legal Counsel specialising in employment and labour law to support our HR operations, advise on regulatory compliance, draft employment contracts, and manage employment-related disputes.`,
    requirements: `• LLB and BL from a recognised Nigerian institution\n• 5+ years of post-call experience in employment or commercial law\n• Deep knowledge of Nigerian labour legislation (CFRN, Labour Act)\n• Experience advising tech companies or multi-national organisations\n• Excellent drafting and negotiation skills`,
    responsibilities: `• Advise HR and management on all employment law matters\n• Draft, review, and negotiate employment contracts and NDAs\n• Represent the company in employment tribunal proceedings\n• Track regulatory developments and update internal policies accordingly`,
    employment_type: 'full_time',
    experience_level: 'senior',
    salary_min: 80000,
    salary_max: 110000,
    skills_required: ['Employment Law', 'Labour Relations', 'Contract Drafting', 'Compliance', 'Dispute Resolution'],
    status: 'published',
  },
  {
    title: 'Operations Manager',
    department: 'Operations',
    location: 'Lagos, Nigeria',
    description: `We are looking for a highly organised Operations Manager to oversee our day-to-day operational functions, optimise internal processes, and ensure cross-functional alignment across the business as we scale.`,
    requirements: `• 6+ years of operations or business management experience\n• Proven track record of process improvement and operational excellence\n• Data-driven approach with strong Excel / Google Sheets skills\n• Experience managing cross-functional teams\n• PMP, Lean Six Sigma, or equivalent certification is an advantage`,
    responsibilities: `• Own and optimise company-wide operational workflows\n• Define and track operational KPIs and SLAs\n• Lead quarterly operational reviews with department heads\n• Partner with finance to manage budgets and vendor contracts`,
    employment_type: 'full_time',
    experience_level: 'lead',
    salary_min: 85000,
    salary_max: 115000,
    skills_required: ['Operations Management', 'Process Improvement', 'KPI Management', 'Project Management', 'Leadership'],
    status: 'published',
  },
  {
    title: 'Full Stack Developer (Python + React)',
    department: 'Engineering',
    location: 'Remote',
    description: `We are looking for a versatile Full Stack Developer to work across our Python/Django backend and React frontend. You will help build new integrations, internal tools, and customer-facing features in a collaborative, remote-first team.`,
    requirements: `• 3+ years of full stack development experience\n• Proficiency in Python (Django or FastAPI) and React\n• Experience with PostgreSQL and Redis\n• Familiarity with Docker and basic DevOps workflows\n• Good written communication skills for a remote environment`,
    responsibilities: `• Build and maintain REST APIs in Django/FastAPI\n• Implement React components and integrate with backend services\n• Write tests for both frontend and backend code\n• Participate in sprint planning and daily standups`,
    employment_type: 'full_time',
    experience_level: 'mid',
    salary_min: 70000,
    salary_max: 95000,
    skills_required: ['Python', 'Django', 'React', 'PostgreSQL', 'Docker'],
    status: 'published',
  },
  {
    title: 'Talent Acquisition Specialist',
    department: 'Human Resources',
    location: 'Remote',
    description: `We are hiring a Talent Acquisition Specialist to manage end-to-end recruitment for technical and non-technical roles across the business. You will source exceptional candidates, manage the interview process, and create a world-class candidate experience.`,
    requirements: `• 3+ years of in-house or agency recruitment experience\n• Experience hiring for tech roles (engineers, designers, data)\n• Proficiency with LinkedIn Recruiter and ATS platforms\n• Strong sourcing skills — Boolean, social, and community channels\n• Excellent interpersonal and negotiation skills`,
    responsibilities: `• Partner with hiring managers to define role requirements and ideal candidate profiles\n• Source and screen candidates through multiple channels\n• Manage interview pipelines and maintain ATS accuracy\n• Extend and negotiate offers, and manage pre-boarding`,
    employment_type: 'full_time',
    experience_level: 'mid',
    salary_min: 45000,
    salary_max: 65000,
    skills_required: ['Talent Sourcing', 'ATS', 'LinkedIn Recruiter', 'Technical Recruiting', 'Interviewing'],
    status: 'published',
  },
  {
    title: 'Social Media & Brand Manager',
    department: 'Marketing',
    location: 'Lagos, Nigeria',
    description: `We are looking for a creative and data-savvy Social Media & Brand Manager to grow our online presence, manage our brand identity across all channels, and build an engaged community of HR professionals and job seekers.`,
    requirements: `• 3+ years of social media management for a brand or agency\n• Strong design eye — proficient in Canva or Adobe Creative Suite\n• Experience managing Meta Ads, LinkedIn Ads, and Google Ads\n• Excellent writing skills with a knack for storytelling\n• Analytical mindset — comfortable reading social analytics dashboards`,
    responsibilities: `• Manage and grow LinkedIn, Twitter/X, Instagram, and TikTok channels\n• Create engaging content, reels, and campaigns that drive brand awareness\n• Monitor brand mentions and engage with the community\n• Report monthly on reach, engagement, and follower growth`,
    employment_type: 'full_time',
    experience_level: 'mid',
    salary_min: 40000,
    salary_max: 58000,
    skills_required: ['Social Media', 'Content Creation', 'Meta Ads', 'Canva', 'Analytics'],
    status: 'published',
  },
  {
    title: 'Junior Software Developer (Internship)',
    department: 'Engineering',
    location: 'Lagos, Nigeria',
    description: `We offer a 6-month paid internship for ambitious junior developers eager to grow in a real-world engineering environment. You will work alongside senior engineers, contribute to live features, and receive structured mentorship and career guidance.`,
    requirements: `• Currently enrolled in or recently graduated from a Computer Science or related programme\n• Basic knowledge of HTML, CSS, and JavaScript\n• Familiarity with at least one backend language (Python, Node.js, or Java)\n• A portfolio or GitHub profile showcasing personal projects\n• Eagerness to learn, ask questions, and take ownership`,
    responsibilities: `• Build small features and fix bugs under the guidance of senior engineers\n• Write unit tests and documentation for assigned modules\n• Participate in daily standups, sprint planning, and retrospectives\n• Complete a structured 6-week onboarding programme`,
    employment_type: 'internship',
    experience_level: 'entry',
    salary_min: 12000,
    salary_max: 18000,
    skills_required: ['JavaScript', 'HTML', 'CSS', 'Git', 'Problem Solving'],
    status: 'published',
  },
];

async function run() {
  try {
    console.log('🔐 Logging in as admin...');
    const loginData = await request('POST', '/auth/login', ADMIN_CREDENTIALS);
    const token = loginData.accessToken;
    if (!token) throw new Error('Login failed — no token returned');
    console.log('✅ Logged in successfully.\n');

    let created = 0;
    let failed = 0;

    for (const job of JOBS) {
      try {
        await request('POST', '/jobs', job, token);
        console.log(`✅ Created: ${job.title}`);
        created++;
      } catch (err) {
        const msg = err?.message || err?.errors?.[0]?.msg || JSON.stringify(err);
        console.error(`❌ Failed [${job.title}]: ${msg}`);
        failed++;
      }
    }

    console.log(`\n🎉 Done! ${created} jobs created, ${failed} failed.`);
    process.exit(0);
  } catch (err) {
    console.error('Fatal error:', err?.message || JSON.stringify(err));
    process.exit(1);
  }
}

run();
