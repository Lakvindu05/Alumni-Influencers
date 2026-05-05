require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const {
  sequelize,
  User,
  Profile,
  Degree,
  Certification,
  Course,
  EmploymentHistory
} = require('../models');

const HASH = bcrypt.hashSync('Password123!', 10);
const NOW = new Date();

const ALUMNI = [
  {
    user: { first_name: 'Aisha', last_name: 'Patel', email: 'aisha.patel@demo.com' },
    profile: { programme: 'Computer Science', graduation_date: '2022-06-15', industry_sector: 'Technology', current_role: 'Software Engineer', current_company: 'Google', linkedin_url: null, bio: 'Full-stack engineer passionate about distributed systems.' },
    employment: [
      { company_name: 'Google', job_title: 'Software Engineer', start_date: '2022-09-01', end_date: null },
      { company_name: 'Internship Co', job_title: 'Junior Developer', start_date: '2021-06-01', end_date: '2021-09-30' }
    ],
    certs: [
      { title: 'AWS Solutions Architect', provider: 'Amazon Web Services', completion_date: '2023-03-01' },
      { title: 'Docker Certified Associate', provider: 'Docker', completion_date: '2022-11-01' }
    ],
    courses: [
      { title: 'Machine Learning', provider: 'Coursera', completion_date: '2021-12-01' },
      { title: 'React Development', provider: 'Udemy', completion_date: '2022-02-01' }
    ],
    degrees: [{ title: 'BSc Computer Science', institution_name: 'University of Westminster', completion_date: '2022-06-15' }]
  },
  {
    user: { first_name: 'James', last_name: 'Okafor', email: 'james.okafor@demo.com' },
    profile: { programme: 'Software Engineering', graduation_date: '2021-06-20', industry_sector: 'Finance', current_role: 'Backend Developer', current_company: 'Barclays', linkedin_url: null, bio: 'Building resilient payment systems at Barclays.' },
    employment: [
      { company_name: 'Barclays', job_title: 'Backend Developer', start_date: '2021-09-01', end_date: null },
      { company_name: 'FinTech Startup', job_title: 'Software Developer', start_date: '2020-07-01', end_date: '2021-08-31' }
    ],
    certs: [
      { title: 'AWS Solutions Architect', provider: 'Amazon Web Services', completion_date: '2022-06-01' },
      { title: 'Kubernetes Administrator', provider: 'CNCF', completion_date: '2023-01-15' }
    ],
    courses: [
      { title: 'Machine Learning', provider: 'Coursera', completion_date: '2022-03-01' },
      { title: 'Node.js Microservices', provider: 'Udemy', completion_date: '2021-05-01' }
    ],
    degrees: [{ title: 'BEng Software Engineering', institution_name: 'University of Westminster', completion_date: '2021-06-20' }]
  },
  {
    user: { first_name: 'Mei', last_name: 'Chen', email: 'mei.chen@demo.com' },
    profile: { programme: 'Data Science', graduation_date: '2023-06-18', industry_sector: 'Technology', current_role: 'Data Analyst', current_company: 'Microsoft', linkedin_url: null, bio: 'Turning raw data into actionable insights.' },
    employment: [
      { company_name: 'Microsoft', job_title: 'Data Analyst', start_date: '2023-08-01', end_date: null }
    ],
    certs: [
      { title: 'Google Data Analytics', provider: 'Google', completion_date: '2023-04-01' },
      { title: 'AWS Solutions Architect', provider: 'Amazon Web Services', completion_date: '2024-01-10' }
    ],
    courses: [
      { title: 'Machine Learning', provider: 'Coursera', completion_date: '2022-11-01' },
      { title: 'Deep Learning Specialization', provider: 'Coursera', completion_date: '2023-02-01' }
    ],
    degrees: [{ title: 'BSc Data Science', institution_name: 'University of Westminster', completion_date: '2023-06-18' }]
  },
  {
    user: { first_name: 'Carlos', last_name: 'Rivera', email: 'carlos.rivera@demo.com' },
    profile: { programme: 'Cybersecurity', graduation_date: '2020-07-10', industry_sector: 'Technology', current_role: 'Security Engineer', current_company: 'GCHQ', linkedin_url: null, bio: 'Offensive security specialist with CISSP.' },
    employment: [
      { company_name: 'GCHQ', job_title: 'Security Engineer', start_date: '2021-01-01', end_date: null },
      { company_name: 'SecureNet Ltd', job_title: 'Penetration Tester', start_date: '2020-08-01', end_date: '2020-12-31' }
    ],
    certs: [
      { title: 'CISSP', provider: 'ISC2', completion_date: '2021-09-01' },
      { title: 'CEH - Certified Ethical Hacker', provider: 'EC-Council', completion_date: '2020-10-01' }
    ],
    courses: [
      { title: 'Ethical Hacking', provider: 'Udemy', completion_date: '2020-05-01' },
      { title: 'React Development', provider: 'Udemy', completion_date: '2019-11-01' }
    ],
    degrees: [{ title: 'BSc Cybersecurity', institution_name: 'University of Westminster', completion_date: '2020-07-10' }]
  },
  {
    user: { first_name: 'Priya', last_name: 'Sharma', email: 'priya.sharma@demo.com' },
    profile: { programme: 'Business IT', graduation_date: '2019-06-25', industry_sector: 'Consulting', current_role: 'IT Consultant', current_company: 'Deloitte', linkedin_url: null, bio: 'Bridging business strategy and technology at Deloitte.' },
    employment: [
      { company_name: 'Deloitte', job_title: 'IT Consultant', start_date: '2020-02-01', end_date: null },
      { company_name: 'KPMG', job_title: 'Business Analyst', start_date: '2019-08-01', end_date: '2020-01-31' }
    ],
    certs: [
      { title: 'PRINCE2 Practitioner', provider: 'Axelos', completion_date: '2020-05-01' },
      { title: 'AWS Solutions Architect', provider: 'Amazon Web Services', completion_date: '2021-07-01' }
    ],
    courses: [
      { title: 'Business Analysis Fundamentals', provider: 'LinkedIn Learning', completion_date: '2019-09-01' },
      { title: 'Machine Learning', provider: 'Coursera', completion_date: '2021-01-01' }
    ],
    degrees: [{ title: 'BSc Business Information Technology', institution_name: 'University of Westminster', completion_date: '2019-06-25' }]
  },
  {
    user: { first_name: 'Liam', last_name: 'Thompson', email: 'liam.thompson@demo.com' },
    profile: { programme: 'Software Engineering', graduation_date: '2022-06-14', industry_sector: 'Technology', current_role: 'Frontend Developer', current_company: 'Spotify', linkedin_url: null, bio: 'Crafting accessible, performant UIs at Spotify.' },
    employment: [
      { company_name: 'Spotify', job_title: 'Frontend Developer', start_date: '2022-10-01', end_date: null },
      { company_name: 'Creative Agency', job_title: 'UI Developer', start_date: '2021-07-01', end_date: '2022-09-30' }
    ],
    certs: [
      { title: 'Docker Certified Associate', provider: 'Docker', completion_date: '2023-02-01' }
    ],
    courses: [
      { title: 'React Development', provider: 'Udemy', completion_date: '2021-04-01' },
      { title: 'TypeScript for Professionals', provider: 'Udemy', completion_date: '2022-01-01' }
    ],
    degrees: [{ title: 'BEng Software Engineering', institution_name: 'University of Westminster', completion_date: '2022-06-14' }]
  },
  {
    user: { first_name: 'Fatima', last_name: 'Al-Rashid', email: 'fatima.alrashid@demo.com' },
    profile: { programme: 'Computer Science', graduation_date: '2023-06-20', industry_sector: 'Healthcare', current_role: 'Software Developer', current_company: 'NHS Digital', linkedin_url: null, bio: 'Using technology to improve healthcare outcomes.' },
    employment: [
      { company_name: 'NHS Digital', job_title: 'Software Developer', start_date: '2023-09-01', end_date: null }
    ],
    certs: [
      { title: 'Docker Certified Associate', provider: 'Docker', completion_date: '2024-01-01' }
    ],
    courses: [
      { title: 'Machine Learning', provider: 'Coursera', completion_date: '2023-01-01' },
      { title: 'Python for Data Science', provider: 'edX', completion_date: '2022-10-01' }
    ],
    degrees: [{ title: 'BSc Computer Science', institution_name: 'University of Westminster', completion_date: '2023-06-20' }]
  },
  {
    user: { first_name: 'Noah', last_name: 'Williams', email: 'noah.williams@demo.com' },
    profile: { programme: 'Data Science', graduation_date: '2021-07-01', industry_sector: 'Finance', current_role: 'Quantitative Analyst', current_company: 'Goldman Sachs', linkedin_url: null, bio: 'Applying statistical models to financial markets.' },
    employment: [
      { company_name: 'Goldman Sachs', job_title: 'Quantitative Analyst', start_date: '2021-10-01', end_date: null },
      { company_name: 'Barclays', job_title: 'Data Analyst', start_date: '2020-06-01', end_date: '2021-09-30' }
    ],
    certs: [
      { title: 'Google Data Analytics', provider: 'Google', completion_date: '2022-02-01' },
      { title: 'CISSP', provider: 'ISC2', completion_date: '2023-06-01' }
    ],
    courses: [
      { title: 'Deep Learning Specialization', provider: 'Coursera', completion_date: '2021-05-01' },
      { title: 'React Development', provider: 'Udemy', completion_date: '2020-08-01' }
    ],
    degrees: [{ title: 'BSc Data Science', institution_name: 'University of Westminster', completion_date: '2021-07-01' }]
  },
  {
    user: { first_name: 'Sofia', last_name: 'Martins', email: 'sofia.martins@demo.com' },
    profile: { programme: 'Business IT', graduation_date: '2020-06-28', industry_sector: 'Consulting', current_role: 'Senior Consultant', current_company: 'Accenture', linkedin_url: null, bio: 'Digital transformation consultant at Accenture.' },
    employment: [
      { company_name: 'Accenture', job_title: 'Senior Consultant', start_date: '2022-03-01', end_date: null },
      { company_name: 'Accenture', job_title: 'Consultant', start_date: '2020-09-01', end_date: '2022-02-28' }
    ],
    certs: [
      { title: 'PRINCE2 Practitioner', provider: 'Axelos', completion_date: '2021-04-01' }
    ],
    courses: [
      { title: 'Business Analysis Fundamentals', provider: 'LinkedIn Learning', completion_date: '2020-10-01' },
      { title: 'Machine Learning', provider: 'Coursera', completion_date: '2022-06-01' }
    ],
    degrees: [{ title: 'BSc Business Information Technology', institution_name: 'University of Westminster', completion_date: '2020-06-28' }]
  },
  {
    user: { first_name: 'Ethan', last_name: 'Nguyen', email: 'ethan.nguyen@demo.com' },
    profile: { programme: 'Cybersecurity', graduation_date: '2022-06-16', industry_sector: 'Government', current_role: 'SOC Analyst', current_company: 'NCSC', linkedin_url: null, bio: 'Monitoring threats for national infrastructure.' },
    employment: [
      { company_name: 'NCSC', job_title: 'SOC Analyst', start_date: '2022-09-01', end_date: null }
    ],
    certs: [
      { title: 'CISSP', provider: 'ISC2', completion_date: '2023-08-01' },
      { title: 'CompTIA Security+', provider: 'CompTIA', completion_date: '2022-07-01' }
    ],
    courses: [
      { title: 'Ethical Hacking', provider: 'Udemy', completion_date: '2022-02-01' },
      { title: 'Cloud Security Fundamentals', provider: 'Coursera', completion_date: '2023-01-01' }
    ],
    degrees: [{ title: 'BSc Cybersecurity', institution_name: 'University of Westminster', completion_date: '2022-06-16' }]
  },
  {
    user: { first_name: 'Isabelle', last_name: 'Dubois', email: 'isabelle.dubois@demo.com' },
    profile: { programme: 'Computer Science', graduation_date: '2019-06-22', industry_sector: 'Media', current_role: 'Full-Stack Developer', current_company: 'BBC', linkedin_url: null, bio: 'Building digital products for the BBC.' },
    employment: [
      { company_name: 'BBC', job_title: 'Full-Stack Developer', start_date: '2020-01-01', end_date: null },
      { company_name: 'ITV Digital', job_title: 'Junior Developer', start_date: '2019-08-01', end_date: '2019-12-31' }
    ],
    certs: [
      { title: 'AWS Solutions Architect', provider: 'Amazon Web Services', completion_date: '2020-09-01' }
    ],
    courses: [
      { title: 'React Development', provider: 'Udemy', completion_date: '2019-10-01' },
      { title: 'GraphQL API Design', provider: 'Pluralsight', completion_date: '2021-03-01' }
    ],
    degrees: [{ title: 'BSc Computer Science', institution_name: 'University of Westminster', completion_date: '2019-06-22' }]
  },
  {
    user: { first_name: 'Marcus', last_name: 'Lee', email: 'marcus.lee@demo.com' },
    profile: { programme: 'Software Engineering', graduation_date: '2024-06-19', industry_sector: 'Technology', current_role: 'Graduate Software Engineer', current_company: 'Amazon', linkedin_url: null, bio: 'Newest grad on the Amazon team.' },
    employment: [
      { company_name: 'Amazon', job_title: 'Graduate Software Engineer', start_date: '2024-09-01', end_date: null }
    ],
    certs: [
      { title: 'AWS Solutions Architect', provider: 'Amazon Web Services', completion_date: '2024-05-01' },
      { title: 'Docker Certified Associate', provider: 'Docker', completion_date: '2024-04-01' }
    ],
    courses: [
      { title: 'Machine Learning', provider: 'Coursera', completion_date: '2023-10-01' },
      { title: 'React Development', provider: 'Udemy', completion_date: '2023-05-01' }
    ],
    degrees: [{ title: 'BEng Software Engineering', institution_name: 'University of Westminster', completion_date: '2024-06-19' }]
  }
];

async function seed() {
  await sequelize.authenticate();
  console.log('Connected to database.');

  for (const alumnus of ALUMNI) {
    const existing = await User.findOne({ where: { email: alumnus.user.email } });
    if (existing) {
      console.log(`Skipping ${alumnus.user.email} — already exists.`);
      continue;
    }

    const user = await User.create({
      ...alumnus.user,
      password_hash: HASH,
      is_verified: true,
      created_on: NOW,
      modified_on: NOW
    });

    const profile = await Profile.create({
      user_id: user.id,
      ...alumnus.profile,
      created_on: NOW,
      modified_on: NOW
    });

    for (const emp of alumnus.employment) {
      await EmploymentHistory.create({ profile_id: profile.id, ...emp, is_current: !emp.end_date });
    }
    for (const cert of alumnus.certs) {
      await Certification.create({ profile_id: profile.id, ...cert });
    }
    for (const course of alumnus.courses) {
      await Course.create({ profile_id: profile.id, ...course });
    }
    for (const deg of alumnus.degrees) {
      await Degree.create({ profile_id: profile.id, ...deg });
    }

    console.log(`Created: ${user.first_name} ${user.last_name}`);
  }

  console.log('\nSeed complete.');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
