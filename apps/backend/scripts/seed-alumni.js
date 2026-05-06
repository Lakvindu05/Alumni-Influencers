require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const {
  sequelize, User, Profile, Degree, Certification, Course, EmploymentHistory
} = require('../models');

const HASH = bcrypt.hashSync('Password123!', 10);
const NOW  = new Date();

// ── Source data pools ────────────────────────────────────────────────────────

const FIRST_NAMES = [
  'Aisha','James','Mei','Carlos','Priya','Liam','Fatima','Noah','Sofia','Ethan',
  'Isabelle','Marcus','Zara','Daniel','Yuki','Oluwaseun','Hannah','Ravi','Chloe','Ahmed',
  'Emily','Mohammed','Grace','Tyler','Amara','Lucas','Nadia','Kieran','Ling','Tariq',
  'Charlotte','Felix','Ananya','Owen','Leila','Jack','Divya','Samuel','Ingrid','Kemi',
  'Thomas','Sana','Ben','Ayesha','Harry','Valeria','George','Shreya','Alice','Kofi',
  'Eleanor','David','Layla','Ryan','Phoebe','Idris','Clara','Mateo','Jasmine','William',
  'Alicia','Patrick','Noor','Henry','Suki','Oliver','Maya','Caleb','Roxanne','Kwame',
  'Tiffany','Jordan','Esme','Leon','Xiomara','Declan','Sunita','Jerome','Astrid','Bilal',
  'Serena','Finn','Imani','Hugo','Sakura','Miles','Farida','Tobias','Yemi','Iris',
  'Aaron','Amira','Samir','Niamh','Elijah','Petra','Rohan','Freya','Darius','Celeste'
];

const LAST_NAMES = [
  'Patel','Okafor','Chen','Rivera','Sharma','Thompson','Al-Rashid','Williams','Martins','Nguyen',
  'Dubois','Lee','Hassan','Kim','Tanaka','Adeyemi','Walsh','Kapoor','Morrison','Ahmed',
  'Clarke','Ibrahim','Mensah','Davis','Kowalski','Santos','Bergstrom','Okoro','Nielsen','Qadir',
  'Evans','Hernandez','Lindqvist','Anand','Scott','Khoury','Park','Ferreira','Jensen','Osei',
  'Baker','Nakamura','Müller','Singh','Roberts','El-Amin','Johansson','Nkosi','Fischer','Reyes',
  'Taylor','Yilmaz','Petrov','Desai','O\'Brien','Alves','Gustafsson','Mwangi','Weber','Castillo',
  'Wright','Hossain','Christensen','Bose','Quinn','Mansour','Larsson','Dlamini','Braun','Vargas',
  'Morgan','Farouk','Eriksen','Pillai','Connolly','Gomes','Andersen','Asante','Koch','Delgado',
  'Hughes','Zafar','Svensson','Iyer','Flynn','Carvalho','Holm','Chukwu','Richter','Morales',
  'Phillips','Bukhari','Thorsen','Nair','Sullivan','Fonseca','Magnusson','Diallo','Schneider','Cruz'
];

const PROGRAMMES = [
  'Computer Science','Computer Science','Computer Science','Computer Science',
  'Software Engineering','Software Engineering','Software Engineering','Software Engineering',
  'Data Science','Data Science','Data Science',
  'Cybersecurity','Cybersecurity',
  'Business IT','Business IT'
];

const GRAD_YEARS = [2019,2019,2020,2020,2020,2021,2021,2021,2021,2022,2022,2022,2022,2022,2023,2023,2023,2024];

const SECTORS = [
  'Technology','Technology','Technology','Technology','Technology',
  'Finance','Finance','Finance',
  'Healthcare','Healthcare',
  'Consulting','Consulting','Consulting',
  'Government','Government',
  'Media',
  'Education'
];

const COMPANIES = [
  'Google','Microsoft','Amazon','Apple','Meta','Netflix','Spotify','Shopify','Stripe','Atlassian',
  'Barclays','HSBC','Goldman Sachs','JPMorgan','Lloyds Banking Group','Revolut','Monzo','NatWest',
  'NHS Digital','Babylon Health','DeepMind Health','AstraZeneca','Philips Healthcare',
  'Accenture','Deloitte','KPMG','PwC','McKinsey','Capgemini','Infosys',
  'GCHQ','NCSC','Home Office','Cabinet Office','MOD Digital',
  'BBC','ITV','Channel 4','Guardian Media','Pearson'
];

const ROLES = [
  'Software Engineer','Senior Software Engineer','Full-Stack Developer','Backend Developer',
  'Frontend Developer','Data Engineer','Data Analyst','Data Scientist','ML Engineer',
  'DevOps Engineer','Cloud Architect','Security Engineer','Penetration Tester','SOC Analyst',
  'Product Manager','IT Consultant','Business Analyst','Solutions Architect',
  'Graduate Software Engineer','Junior Developer','Platform Engineer','Site Reliability Engineer'
];

const CERTS_POOL = [
  { title: 'AWS Solutions Architect', provider: 'Amazon Web Services' },
  { title: 'AWS Cloud Practitioner', provider: 'Amazon Web Services' },
  { title: 'Google Cloud Associate', provider: 'Google Cloud' },
  { title: 'Azure Fundamentals', provider: 'Microsoft' },
  { title: 'Azure Developer Associate', provider: 'Microsoft' },
  { title: 'Docker Certified Associate', provider: 'Docker' },
  { title: 'Kubernetes Administrator', provider: 'CNCF' },
  { title: 'CISSP', provider: 'ISC2' },
  { title: 'CompTIA Security+', provider: 'CompTIA' },
  { title: 'CEH - Certified Ethical Hacker', provider: 'EC-Council' },
  { title: 'Google Data Analytics', provider: 'Google' },
  { title: 'PRINCE2 Practitioner', provider: 'Axelos' },
  { title: 'Certified Scrum Master', provider: 'Scrum Alliance' },
  { title: 'Terraform Associate', provider: 'HashiCorp' },
  { title: 'Professional Data Engineer', provider: 'Google Cloud' }
];

const COURSES_POOL = [
  { title: 'Machine Learning', provider: 'Coursera' },
  { title: 'Deep Learning Specialization', provider: 'Coursera' },
  { title: 'React Development', provider: 'Udemy' },
  { title: 'Node.js Microservices', provider: 'Udemy' },
  { title: 'TypeScript for Professionals', provider: 'Udemy' },
  { title: 'Python for Data Science', provider: 'edX' },
  { title: 'Cloud Security Fundamentals', provider: 'Coursera' },
  { title: 'Ethical Hacking', provider: 'Udemy' },
  { title: 'Business Analysis Fundamentals', provider: 'LinkedIn Learning' },
  { title: 'GraphQL API Design', provider: 'Pluralsight' },
  { title: 'Docker & Kubernetes', provider: 'Udemy' },
  { title: 'Data Structures & Algorithms', provider: 'Coursera' },
  { title: 'System Design Fundamentals', provider: 'Pluralsight' },
  { title: 'Agile Project Management', provider: 'LinkedIn Learning' },
  { title: 'SQL for Analytics', provider: 'DataCamp' }
];

const INSTITUTIONS = [
  'University of Westminster','University of London','King\'s College London',
  'University College London','University of Manchester','University of Edinburgh',
  'University of Birmingham','University of Bristol','University of Sheffield'
];

const DEGREE_TITLES = {
  'Computer Science': 'BSc Computer Science',
  'Software Engineering': 'BEng Software Engineering',
  'Data Science': 'BSc Data Science',
  'Cybersecurity': 'BSc Cybersecurity',
  'Business IT': 'BSc Business Information Technology'
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function pickN(arr, n) {
  const copy = [...arr];
  const result = [];
  for (let i = 0; i < n && copy.length; i++) {
    const idx = Math.floor(Math.random() * copy.length);
    result.push(copy.splice(idx, 1)[0]);
  }
  return result;
}

function gradDate(year) {
  const month = pick(['06','07']);
  const day   = pick(['10','14','18','22','25']);
  return `${year}-${month}-${day}`;
}

function startDate(gradYear) {
  const y = gradYear + Math.floor(Math.random() * 3);
  return `${y}-${pick(['01','03','06','09'])}-01`;
}

function prevDate(base, yearsBack) {
  const d = new Date(base);
  d.setFullYear(d.getFullYear() - yearsBack);
  return d.toISOString().split('T')[0];
}

function certDate(gradYear) {
  const y = gradYear + 1 + Math.floor(Math.random() * 3);
  return `${y}-${pick(['01','03','05','07','09','11'])}-01`;
}

// ── Build alumni array ────────────────────────────────────────────────────────

const alumni = [];
const usedEmails = new Set();

for (let i = 0; i < 100; i++) {
  let first, last, email;
  do {
    first = FIRST_NAMES[i % FIRST_NAMES.length];
    last  = LAST_NAMES[i % LAST_NAMES.length];
    email = `${first.toLowerCase().replace(/[^a-z]/g,'')}.${last.toLowerCase().replace(/[^a-z]/g,'')}${i}@demo.com`;
  } while (usedEmails.has(email));
  usedEmails.add(email);

  const programme  = PROGRAMMES[i % PROGRAMMES.length];
  const gradYear   = GRAD_YEARS[i % GRAD_YEARS.length];
  const sector     = SECTORS[i % SECTORS.length];
  const company    = pick(COMPANIES);
  const role       = pick(ROLES);
  const start      = startDate(gradYear);
  const certs      = pickN(CERTS_POOL, pick([1,1,2,2,3])).map(c => ({ ...c, completion_date: certDate(gradYear) }));
  const courses    = pickN(COURSES_POOL, pick([1,2,2,3])).map(c => ({ ...c, completion_date: certDate(gradYear) }));

  const employment = [
    { company_name: company, job_title: role, start_date: start, end_date: null }
  ];
  if (Math.random() > 0.4) {
    employment.push({
      company_name: pick(COMPANIES),
      job_title: pick(ROLES),
      start_date: prevDate(start, 2),
      end_date: prevDate(start, 0)
    });
  }

  alumni.push({
    user: { first_name: first, last_name: last, email },
    profile: {
      programme,
      graduation_date: gradDate(gradYear),
      industry_sector: sector,
      current_role: role,
      current_company: company,
      linkedin_url: null,
      bio: null
    },
    employment,
    certs,
    courses,
    degrees: [{ title: DEGREE_TITLES[programme], institution_name: pick(INSTITUTIONS), completion_date: gradDate(gradYear) }]
  });
}

// ── Seed ──────────────────────────────────────────────────────────────────────

async function seed() {
  await sequelize.authenticate();
  console.log('Connected.\n');

  let created = 0, skipped = 0;

  for (const a of alumni) {
    const existing = await User.findOne({ where: { email: a.user.email } });
    if (existing) { skipped++; continue; }

    const user = await User.create({
      ...a.user,
      password_hash: HASH,
      is_verified: true,
      created_on: NOW,
      modified_on: NOW
    });

    const profile = await Profile.create({
      user_id: user.id,
      ...a.profile,
      created_on: NOW,
      modified_on: NOW
    });

    for (const emp  of a.employment) await EmploymentHistory.create({ profile_id: profile.id, ...emp, is_current: !emp.end_date });
    for (const cert of a.certs)      await Certification.create({ profile_id: profile.id, ...cert });
    for (const c    of a.courses)    await Course.create({ profile_id: profile.id, ...c });
    for (const deg  of a.degrees)    await Degree.create({ profile_id: profile.id, ...deg });

    created++;
    process.stdout.write(`\r  Created ${created} alumni...`);
  }

  console.log(`\n\nDone — ${created} created, ${skipped} skipped (already exist).`);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
