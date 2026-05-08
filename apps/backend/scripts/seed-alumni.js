require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const {
  sequelize, User, Profile, Degree, Certification, Course, Licence, EmploymentHistory
} = require('../models');

const HASH = bcrypt.hashSync('Password123!', 10);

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
  'Computer Science','Computer Science','Computer Science','Computer Science','Computer Science',
  'Software Engineering','Software Engineering','Software Engineering','Software Engineering',
  'Data Science','Data Science','Data Science','Data Science',
  'Cybersecurity','Cybersecurity','Cybersecurity',
  'Business IT','Business IT','Business IT',
  'Artificial Intelligence','Artificial Intelligence',
  'Network Engineering','Network Engineering'
];

const GRAD_YEARS = [
  2021, 2021, 2021, 2021, 2021,
  2022, 2022, 2022, 2022, 2022, 2022,
  2023, 2023, 2023, 2023, 2023,
  2024, 2024, 2024, 2024,
  2025, 2025, 2025
];

const SECTORS = [
  'Technology','Technology','Technology','Technology','Technology','Technology',
  'Finance','Finance','Finance','Finance',
  'Healthcare','Healthcare',
  'Consulting','Consulting','Consulting',
  'Government','Government',
  'Media','Media',
  'Education',
  'Retail & E-Commerce',
  'Telecommunications'
];

const COMPANIES = [
  'Google','Microsoft','Amazon','Apple','Meta','Netflix','Spotify','Shopify','Stripe','Atlassian',
  'Barclays','HSBC','Goldman Sachs','JPMorgan','Lloyds Banking Group','Revolut','Monzo','NatWest',
  'NHS Digital','Babylon Health','DeepMind Health','AstraZeneca','Philips Healthcare',
  'Accenture','Deloitte','KPMG','PwC','McKinsey','Capgemini','Infosys',
  'GCHQ','NCSC','Home Office','Cabinet Office','MOD Digital',
  'BBC','ITV','Channel 4','Guardian Media','Pearson',
  'BT Group','Vodafone','O2','Sky','Cisco',
  'Ocado Technology','ASOS','Booking.com','Zalando','eBay'
];

const ROLES = [
  'Software Engineer','Senior Software Engineer','Full-Stack Developer','Backend Developer',
  'Frontend Developer','Data Engineer','Data Analyst','Data Scientist','ML Engineer',
  'DevOps Engineer','Cloud Architect','Security Engineer','Penetration Tester','SOC Analyst',
  'Product Manager','IT Consultant','Business Analyst','Solutions Architect',
  'Graduate Software Engineer','Junior Developer','Platform Engineer','Site Reliability Engineer',
  'AI Engineer','Network Engineer','Cybersecurity Analyst','Cloud Engineer'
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
  { title: 'Professional Data Engineer', provider: 'Google Cloud' },
  { title: 'CCNA', provider: 'Cisco' },
  { title: 'CompTIA Network+', provider: 'CompTIA' },
  { title: 'AWS DevOps Engineer', provider: 'Amazon Web Services' }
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
  { title: 'SQL for Analytics', provider: 'DataCamp' },
  { title: 'Natural Language Processing', provider: 'Coursera' },
  { title: 'Cybersecurity Essentials', provider: 'Cisco Networking Academy' },
  { title: 'Power BI for Analysts', provider: 'LinkedIn Learning' }
];

const LICENCES_POOL = [
  { title: 'Driving Licence – Category B', provider: 'DVLA' },
  { title: 'SIA Door Supervisor', provider: 'Security Industry Authority' },
  { title: 'NEBOSH General Certificate', provider: 'NEBOSH' },
  { title: 'IOSH Managing Safely', provider: 'IOSH' },
  { title: 'Ofsted DBS Enhanced Check', provider: 'DBS' },
  { title: 'First Aid at Work', provider: 'St John Ambulance' },
  { title: 'FCA Approved Person', provider: 'Financial Conduct Authority' },
  { title: 'CFA Level 1', provider: 'CFA Institute' }
];

const INSTITUTIONS = [
  'University of Westminster','University of London','King\'s College London',
  'University College London','University of Manchester','University of Edinburgh',
  'University of Birmingham','University of Bristol','University of Sheffield',
  'University of Leeds','University of Nottingham','University of Warwick'
];

const DEGREE_TITLES = {
  'Computer Science':       'BSc Computer Science',
  'Software Engineering':   'BEng Software Engineering',
  'Data Science':           'BSc Data Science',
  'Cybersecurity':          'BSc Cybersecurity',
  'Business IT':            'BSc Business Information Technology',
  'Artificial Intelligence':'BSc Artificial Intelligence',
  'Network Engineering':    'BEng Network Engineering'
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
  return `${year}-${pick(['06','07'])}-${pick(['10','14','18','22','25'])}`;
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

// Spread registrations across Jan 2024 – Apr 2026 for a meaningful trends chart
function registrationDate() {
  const start = new Date('2024-01-01').getTime();
  const end   = new Date('2026-04-30').getTime();
  return new Date(start + Math.random() * (end - start));
}

// ── Build alumni array ────────────────────────────────────────────────────────

const alumni = [];
const usedEmails = new Set();

for (let i = 0; i < 200; i++) {
  const first = FIRST_NAMES[i % FIRST_NAMES.length];
  const last  = LAST_NAMES[i % LAST_NAMES.length];
  const email = `${first.toLowerCase().replace(/[^a-z]/g,'')}.${last.toLowerCase().replace(/[^a-z]/g,'')}${i}@demo.com`;

  const programme = pick(PROGRAMMES);
  const gradYear  = pick(GRAD_YEARS);
  const sector    = pick(SECTORS);
  const company   = pick(COMPANIES);
  const role      = pick(ROLES);
  const start     = startDate(gradYear);
  const createdAt = registrationDate();

  const certs    = pickN(CERTS_POOL,    pick([1, 1, 2, 2, 3])).map(c => ({ ...c, completion_date: certDate(gradYear) }));
  const courses  = pickN(COURSES_POOL,  pick([1, 2, 2, 3])).map(c => ({ ...c, completion_date: certDate(gradYear) }));
  const licences = Math.random() > 0.55 ? pickN(LICENCES_POOL, pick([1, 1, 2])).map(l => ({ ...l, completion_date: certDate(gradYear) })) : [];

  const employment = [
    { company_name: company, job_title: role, start_date: start, end_date: null }
  ];
  if (Math.random() > 0.4) {
    employment.push({
      company_name: pick(COMPANIES),
      job_title:    pick(ROLES),
      start_date:   prevDate(start, 2),
      end_date:     prevDate(start, 0)
    });
  }

  alumni.push({
    user: { first_name: first, last_name: last, email },
    profile: {
      programme,
      graduation_date: gradDate(gradYear),
      industry_sector: sector,
      current_role:    role,
      current_company: company,
      linkedin_url:    null,
      bio:             null
    },
    employment,
    certs,
    courses,
    licences,
    degrees: [{
      title:            DEGREE_TITLES[programme] || `BSc ${programme}`,
      institution_name: pick(INSTITUTIONS),
      completion_date:  gradDate(gradYear)
    }],
    createdAt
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
      is_verified:   true,
      created_on:    a.createdAt,
      modified_on:   a.createdAt
    });

    const profile = await Profile.create({
      user_id: user.id,
      ...a.profile,
      created_on:  a.createdAt,
      modified_on: a.createdAt
    });

    for (const emp  of a.employment) await EmploymentHistory.create({ profile_id: profile.id, ...emp, is_current: !emp.end_date });
    for (const cert of a.certs)      await Certification.create({ profile_id: profile.id, ...cert });
    for (const c    of a.courses)    await Course.create({ profile_id: profile.id, ...c });
    for (const l    of a.licences)   await Licence.create({ profile_id: profile.id, ...l });
    for (const deg  of a.degrees)    await Degree.create({ profile_id: profile.id, ...deg });

    created++;
    process.stdout.write(`\r  Created ${created} alumni...`);
  }

  console.log(`\n\nDone — ${created} created, ${skipped} skipped (already exist).`);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
