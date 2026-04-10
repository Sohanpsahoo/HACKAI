// Shared hackathon data store using localStorage
// Both Company and Student portals read/write through these helpers

const HACKATHON_KEY = 'hackai_hackathons';

// Seed data (used as default if nothing in localStorage)
const seedHackathons = [
  {
    id: 1,
    companyName: 'TechNova Corp',
    companyId: 'TECH001',
    title: 'Innovation Challenge 2026',
    status: 'live',
    theme: 'Build an AI-powered placement solution',
    startDate: 'Apr 5, 2026',
    endDate: 'Apr 20, 2026',
    prize: '₹50,000 + Direct Interview',
    registered: 142,
    submissions: 38,
    applicants: [
      { id: 1, name: 'Alex Doe', college: 'IIT Bombay', team: 'Team Alpha', status: 'submitted', score: 92, project: 'AI Resume Matcher', phone: '9876543210' },
      { id: 2, name: 'Priya Sharma', college: 'NIT Trichy', team: 'CodeCraft', status: 'submitted', score: 88, project: 'Smart Interview Bot', phone: '9876543211' },
      { id: 3, name: 'Ravi Kumar', college: 'BITS Pilani', team: 'Innovators', status: 'submitted', score: 85, project: 'Skill Gap Analyzer', phone: '9876543212' },
      { id: 4, name: 'Neha Iyer', college: 'VIT Vellore', team: 'DevDynamos', status: 'in-progress', score: null, project: 'Placement Tracker', phone: '9876543213' },
      { id: 5, name: 'Saurabh Patel', college: 'DTU Delhi', team: 'HackSquad', status: 'submitted', score: 78, project: 'Campus Connect', phone: '9876543214' },
      { id: 6, name: 'Ankita Das', college: 'IIIT Hyderabad', team: 'TechTitans', status: 'in-progress', score: null, project: 'Mock Interview AI', phone: '9876543215' },
    ],
  },
  {
    id: 2,
    companyName: 'TechNova Corp',
    companyId: 'TECH001',
    title: 'Code Sprint Q1',
    status: 'completed',
    theme: 'Optimize campus recruitment workflows',
    startDate: 'Feb 10, 2026',
    endDate: 'Feb 25, 2026',
    prize: '₹30,000 + Internship Offer',
    registered: 98,
    submissions: 52,
    applicants: [
      { id: 7, name: 'Vikram Singh', college: 'IIT Delhi', team: 'SprintMasters', status: 'winner', score: 96, project: 'RecruiterAI Dashboard', phone: '9876543216' },
      { id: 8, name: 'Meera Reddy', college: 'NIT Warangal', team: 'ByteForce', status: 'submitted', score: 89, project: 'Auto Job Matcher', phone: '9876543217' },
      { id: 9, name: 'Arjun Nair', college: 'COEP Pune', team: 'LogicLab', status: 'submitted', score: 82, project: 'Interview Prep Tool', phone: '9876543218' },
    ],
  },
  {
    id: 3,
    companyName: 'DataSync Solutions',
    companyId: 'DATA002',
    title: 'DataHack 2026',
    status: 'live',
    theme: 'Solve real-world data engineering challenges using modern pipelines',
    startDate: 'Apr 8, 2026',
    endDate: 'Apr 22, 2026',
    prize: '₹40,000 + Pre-Placement Interview',
    registered: 76,
    submissions: 12,
    applicants: [
      { id: 10, name: 'Kiran Mehta', college: 'IIIT Delhi', team: 'PipelinePros', status: 'submitted', score: 91, project: 'Real-time ETL Dashboard', phone: '9876543219' },
      { id: 11, name: 'Sneha Kulkarni', college: 'COEP Pune', team: 'DataMinds', status: 'in-progress', score: null, project: 'Anomaly Detector', phone: '9876543220' },
    ],
  },
];

export function getHackathons() {
  try {
    const stored = localStorage.getItem(HACKATHON_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    // ignore parse errors
  }
  // First load — seed and return
  localStorage.setItem(HACKATHON_KEY, JSON.stringify(seedHackathons));
  return seedHackathons;
}

export function saveHackathons(hackathons) {
  localStorage.setItem(HACKATHON_KEY, JSON.stringify(hackathons));
}

export function addHackathon(hackathon) {
  const list = getHackathons();
  list.unshift(hackathon);
  saveHackathons(list);
  return list;
}

export function registerForHackathon(hackathonId, studentInfo) {
  const list = getHackathons();
  const hack = list.find((h) => h.id === hackathonId);
  if (!hack) return list;

  // Prevent duplicate registration
  const alreadyRegistered = hack.applicants.some(
    (a) => a.phone === studentInfo.phone
  );
  if (alreadyRegistered) return list;

  hack.applicants.push({
    id: Date.now(),
    name: studentInfo.name,
    college: studentInfo.collegeName || studentInfo.college || 'N/A',
    team: studentInfo.team || 'Solo',
    status: 'in-progress',
    score: null,
    project: studentInfo.project || 'TBD',
    phone: studentInfo.phone,
  });
  hack.registered = (hack.registered || 0) + 1;

  saveHackathons(list);
  return list;
}

export function isStudentRegistered(hackathonId, phone) {
  const list = getHackathons();
  const hack = list.find((h) => h.id === hackathonId);
  if (!hack) return false;
  return hack.applicants.some((a) => a.phone === phone);
}
