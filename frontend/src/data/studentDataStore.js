// Shared student data store — connects Student Portal ↔ TPC Portal via localStorage
// Dummy students auto-match TPC's college. Real students appear when they register + upload resumes.

const STUDENTS_KEY = 'hackai_all_students';

// ── Dummy Students (college is set dynamically based on TPC) ─────────────────
function createSeedStudents(collegeName) {
  return [
    {
      phone: 'SEED_001', name: 'Aarav Mehta', collegeName, course: 'B.Tech CSE', year: '4th Year',
      journey: { stage: 'offers', appliedCount: 12, interviewCount: 5, offersCount: 2 },
      crewResult: {
        resumeAnalysis: { atsScore: 88, skills: [
          { name: 'React.js', level: 92, status: 'strong' }, { name: 'Node.js', level: 85, status: 'strong' },
          { name: 'Python', level: 78, status: 'good' }, { name: 'DSA', level: 90, status: 'strong' },
          { name: 'System Design', level: 72, status: 'good' }, { name: 'SQL', level: 80, status: 'good' },
        ], suggestions: [{ type: 'good', text: 'Strong full-stack profile' }] },
        jobMatches: [{ company: 'Google', role: 'SDE Intern', match: 92, source: 'LinkedIn', status: 'interview' }],
        coachTips: [{ category: 'Portfolio', tip: 'Add open source contributions', priority: 'medium', impact: 'Visibility boost' }],
      }
    },
    {
      phone: 'SEED_002', name: 'Priya Sharma', collegeName, course: 'B.Tech IT', year: '3rd Year',
      journey: { stage: 'interviews', appliedCount: 8, interviewCount: 3, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 62, skills: [
          { name: 'Java', level: 70, status: 'good' }, { name: 'React.js', level: 45, status: 'moderate' },
          { name: 'DSA', level: 55, status: 'moderate' }, { name: 'SQL', level: 68, status: 'good' },
          { name: 'Python', level: 40, status: 'moderate' }, { name: 'Communication', level: 75, status: 'good' },
        ], suggestions: [{ type: 'critical', text: 'Improve React and DSA skills urgently' }] },
        jobMatches: [{ company: 'Infosys', role: 'Systems Engineer', match: 71, source: 'Naukri', status: 'applied' }],
        coachTips: [{ category: 'Skill Gap', tip: 'Focus on React.js fundamentals', priority: 'high', impact: 'Opens frontend roles' }],
      }
    },
    {
      phone: 'SEED_003', name: 'Rahul Verma', collegeName, course: 'B.Tech ECE', year: '4th Year',
      journey: { stage: 'skills', appliedCount: 0, interviewCount: 0, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 28, skills: [
          { name: 'C++', level: 35, status: 'weak' }, { name: 'Python', level: 30, status: 'weak' },
          { name: 'DSA', level: 25, status: 'weak' }, { name: 'Communication', level: 50, status: 'moderate' },
        ], suggestions: [{ type: 'critical', text: 'Resume needs complete overhaul' }] },
        jobMatches: [],
        coachTips: [{ category: 'Resume Fix', tip: 'Add projects and internships immediately', priority: 'high', impact: 'Critical for ATS' }],
      }
    },
    {
      phone: 'SEED_004', name: 'Sneha Kulkarni', collegeName, course: 'B.Tech CSE', year: '3rd Year',
      journey: { stage: 'applications', appliedCount: 15, interviewCount: 0, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 74, skills: [
          { name: 'Python', level: 82, status: 'strong' }, { name: 'Machine Learning', level: 78, status: 'good' },
          { name: 'TensorFlow', level: 70, status: 'good' }, { name: 'SQL', level: 65, status: 'good' },
          { name: 'DSA', level: 58, status: 'moderate' },
        ], suggestions: [{ type: 'improvement', text: 'Strengthen DSA for coding rounds' }] },
        jobMatches: [{ company: 'Amazon', role: 'ML Intern', match: 78, source: 'LinkedIn', status: 'applied' }],
        coachTips: [{ category: 'Interview Prep', tip: 'Practice LeetCode medium problems', priority: 'high', impact: 'Clear coding rounds' }],
      }
    },
    {
      phone: 'SEED_005', name: 'Vikram Singh', collegeName, course: 'B.Tech CSE', year: '4th Year',
      journey: { stage: 'skills', appliedCount: 1, interviewCount: 0, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 35, skills: [
          { name: 'HTML/CSS', level: 60, status: 'moderate' }, { name: 'JavaScript', level: 42, status: 'moderate' },
          { name: 'Python', level: 38, status: 'weak' }, { name: 'DSA', level: 20, status: 'weak' },
        ], suggestions: [{ type: 'critical', text: 'No projects listed, add at least 3' }] },
        jobMatches: [],
        coachTips: [{ category: 'Resume Fix', tip: 'Build 2-3 full-stack projects', priority: 'high', impact: 'Essential for any role' }],
      }
    },
    {
      phone: 'SEED_006', name: 'Ananya Iyer', collegeName, course: 'B.Tech CSE', year: '3rd Year',
      journey: { stage: 'offers', appliedCount: 10, interviewCount: 6, offersCount: 3 },
      crewResult: {
        resumeAnalysis: { atsScore: 94, skills: [
          { name: 'DSA', level: 95, status: 'strong' }, { name: 'System Design', level: 88, status: 'strong' },
          { name: 'React.js', level: 90, status: 'strong' }, { name: 'Node.js', level: 85, status: 'strong' },
          { name: 'Python', level: 92, status: 'strong' }, { name: 'AWS', level: 78, status: 'good' },
        ], suggestions: [{ type: 'good', text: 'Excellent profile, top 5% of batch' }] },
        jobMatches: [{ company: 'Google', role: 'SDE I', match: 96, source: 'LinkedIn', status: 'interview' }],
        coachTips: [{ category: 'Networking', tip: 'Start contributing to open source', priority: 'low', impact: 'Long-term visibility' }],
      }
    },
    {
      phone: 'SEED_007', name: 'Rohan Gupta', collegeName, course: 'B.Tech IT', year: '4th Year',
      journey: { stage: 'interviews', appliedCount: 7, interviewCount: 2, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 68, skills: [
          { name: 'Java', level: 75, status: 'good' }, { name: 'Spring Boot', level: 70, status: 'good' },
          { name: 'DSA', level: 62, status: 'moderate' }, { name: 'SQL', level: 72, status: 'good' },
          { name: 'React.js', level: 45, status: 'moderate' },
        ], suggestions: [{ type: 'improvement', text: 'Add frontend skills to become full-stack' }] },
        jobMatches: [{ company: 'Flipkart', role: 'Backend Engineer', match: 74, source: 'Naukri', status: 'applied' }],
        coachTips: [{ category: 'Skill Gap', tip: 'Learn React.js basics in 2 weeks', priority: 'medium', impact: 'Full-stack eligibility' }],
      }
    },
    {
      phone: 'SEED_008', name: 'Meera Reddy', collegeName, course: 'B.Tech CSE', year: '3rd Year',
      journey: { stage: 'applications', appliedCount: 5, interviewCount: 0, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 55, skills: [
          { name: 'Python', level: 65, status: 'good' }, { name: 'Data Analysis', level: 60, status: 'moderate' },
          { name: 'SQL', level: 58, status: 'moderate' }, { name: 'DSA', level: 40, status: 'moderate' },
        ], suggestions: [{ type: 'improvement', text: 'Focus on Python libraries for data science' }] },
        jobMatches: [{ company: 'Deloitte', role: 'Data Analyst Intern', match: 68, source: 'Indeed', status: 'applied' }],
        coachTips: [{ category: 'Portfolio', tip: 'Publish Kaggle notebooks', priority: 'medium', impact: 'Showcase data skills' }],
      }
    },
    {
      phone: 'SEED_009', name: 'Arjun Nair', collegeName, course: 'B.Tech CSE', year: '4th Year',
      journey: { stage: 'offers', appliedCount: 9, interviewCount: 4, offersCount: 1 },
      crewResult: {
        resumeAnalysis: { atsScore: 82, skills: [
          { name: 'C++', level: 88, status: 'strong' }, { name: 'DSA', level: 85, status: 'strong' },
          { name: 'System Design', level: 75, status: 'good' }, { name: 'Python', level: 80, status: 'good' },
          { name: 'OS', level: 78, status: 'good' },
        ], suggestions: [{ type: 'good', text: 'Strong fundamentals, good placement profile' }] },
        jobMatches: [{ company: 'Microsoft', role: 'SDE Intern', match: 85, source: 'LinkedIn', status: 'interview' }],
        coachTips: [{ category: 'Interview Prep', tip: 'Practice system design mock interviews', priority: 'medium', impact: 'Crack L5+ rounds' }],
      }
    },
    {
      phone: 'SEED_010', name: 'Kavya Joshi', collegeName, course: 'B.Tech CSE', year: '3rd Year',
      journey: { stage: 'applications', appliedCount: 3, interviewCount: 0, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 48, skills: [
          { name: 'JavaScript', level: 55, status: 'moderate' }, { name: 'React.js', level: 42, status: 'moderate' },
          { name: 'HTML/CSS', level: 70, status: 'good' }, { name: 'DSA', level: 35, status: 'weak' },
        ], suggestions: [{ type: 'critical', text: 'DSA and backend skills critically low' }] },
        jobMatches: [{ company: 'TCS', role: 'Web Developer', match: 55, source: 'Naukri', status: 'not-applied' }],
        coachTips: [{ category: 'Skill Gap', tip: 'Complete DSA course in 4 weeks', priority: 'high', impact: 'Clear basic coding rounds' }],
      }
    },
    {
      phone: 'SEED_011', name: 'Saurabh Patel', collegeName, course: 'B.Tech ICT', year: '4th Year',
      journey: { stage: 'skills', appliedCount: 0, interviewCount: 0, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 22, skills: [
          { name: 'C', level: 30, status: 'weak' }, { name: 'DSA', level: 15, status: 'weak' },
          { name: 'Communication', level: 45, status: 'moderate' },
        ], suggestions: [{ type: 'critical', text: 'Extremely sparse resume' }] },
        jobMatches: [],
        coachTips: [{ category: 'Resume Fix', tip: 'Start with resume basics and add any project', priority: 'high', impact: 'Foundation for placement' }],
      }
    },
    {
      phone: 'SEED_012', name: 'Tanvi Deshmukh', collegeName, course: 'B.Tech CSE', year: '3rd Year',
      journey: { stage: 'interviews', appliedCount: 11, interviewCount: 4, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 76, skills: [
          { name: 'Python', level: 80, status: 'good' }, { name: 'Django', level: 75, status: 'good' },
          { name: 'React.js', level: 68, status: 'good' }, { name: 'DSA', level: 70, status: 'good' },
          { name: 'Docker', level: 55, status: 'moderate' },
        ], suggestions: [{ type: 'improvement', text: 'Add cloud deployment experience' }] },
        jobMatches: [{ company: 'Razorpay', role: 'Full Stack Dev', match: 80, source: 'LinkedIn', status: 'interview' }],
        coachTips: [{ category: 'Portfolio', tip: 'Deploy projects on AWS/Vercel', priority: 'medium', impact: 'Shows production readiness' }],
      }
    },
    {
      phone: 'SEED_013', name: 'Aditya Rao', collegeName, course: 'B.Tech CSE', year: '4th Year',
      journey: { stage: 'offers', appliedCount: 14, interviewCount: 8, offersCount: 4 },
      crewResult: {
        resumeAnalysis: { atsScore: 96, skills: [
          { name: 'DSA', level: 98, status: 'strong' }, { name: 'System Design', level: 92, status: 'strong' },
          { name: 'React.js', level: 90, status: 'strong' }, { name: 'Go', level: 85, status: 'strong' },
          { name: 'Python', level: 95, status: 'strong' }, { name: 'AWS', level: 88, status: 'strong' },
        ], suggestions: [{ type: 'good', text: 'Top-tier profile, multiple offers expected' }] },
        jobMatches: [{ company: 'Google', role: 'SDE II', match: 98, source: 'LinkedIn', status: 'interview' }],
        coachTips: [{ category: 'Networking', tip: 'Negotiate offers for best package', priority: 'low', impact: 'Maximize CTC' }],
      }
    },
    {
      phone: 'SEED_014', name: 'Neha Agarwal', collegeName, course: 'B.Tech IT', year: '3rd Year',
      journey: { stage: 'applications', appliedCount: 6, interviewCount: 1, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 58, skills: [
          { name: 'Java', level: 62, status: 'moderate' }, { name: 'DSA', level: 50, status: 'moderate' },
          { name: 'SQL', level: 55, status: 'moderate' }, { name: 'React.js', level: 48, status: 'moderate' },
        ], suggestions: [{ type: 'improvement', text: 'Needs stronger core CS fundamentals' }] },
        jobMatches: [{ company: 'Wipro', role: 'Software Trainee', match: 62, source: 'Naukri', status: 'applied' }],
        coachTips: [{ category: 'Skill Gap', tip: 'Master one framework thoroughly', priority: 'high', impact: 'Stand out in interviews' }],
      }
    },
    {
      phone: 'SEED_015', name: 'Kiran Mehta', collegeName, course: 'B.Tech CSE-AI', year: '4th Year',
      journey: { stage: 'interviews', appliedCount: 8, interviewCount: 3, offersCount: 0 },
      crewResult: {
        resumeAnalysis: { atsScore: 79, skills: [
          { name: 'Python', level: 88, status: 'strong' }, { name: 'Deep Learning', level: 82, status: 'strong' },
          { name: 'PyTorch', level: 78, status: 'good' }, { name: 'NLP', level: 75, status: 'good' },
          { name: 'DSA', level: 60, status: 'moderate' },
        ], suggestions: [{ type: 'improvement', text: 'Strengthen DSA for coding rounds at AI companies' }] },
        jobMatches: [{ company: 'OpenAI', role: 'ML Engineer Intern', match: 82, source: 'LinkedIn', status: 'applied' }],
        coachTips: [{ category: 'Interview Prep', tip: 'Practice ML system design questions', priority: 'high', impact: 'Crack ML-specific rounds' }],
      }
    },
  ];
}

/** Deduplicate students — removes entries with same phone or same name+college */
function deduplicateStudents(students) {
  const seen = new Map(); // phone → index
  const nameCollegeMap = new Map(); // "name|college" → index
  const result = [];

  for (const s of students) {
    const phone = (s.phone || '').trim();
    const nameKey = `${(s.name || '').trim().toLowerCase()}|${(s.collegeName || '').trim().toLowerCase()}`;

    // Skip if we already have this phone (keep the one with more data)
    if (phone && seen.has(phone)) {
      const existingIdx = seen.get(phone);
      const existing = result[existingIdx];
      // Keep whichever has a crewResult or more data
      if (!existing.crewResult && s.crewResult) {
        result[existingIdx] = { ...existing, ...s };
      }
      continue;
    }

    // Skip if same name+college combo (but not empty/generic)
    if (s.name && s.name !== 'Student' && nameCollegeMap.has(nameKey)) {
      const existingIdx = nameCollegeMap.get(nameKey);
      const existing = result[existingIdx];
      if (!existing.crewResult && s.crewResult) {
        result[existingIdx] = { ...existing, ...s };
      }
      continue;
    }

    const idx = result.length;
    result.push(s);
    if (phone) seen.set(phone, idx);
    if (s.name && s.name !== 'Student') nameCollegeMap.set(nameKey, idx);
  }

  return result;
}

/** Get all students. If first load, seed with dummy data matching TPC college */
export function getAllStudents() {
  try {
    const stored = localStorage.getItem(STUDENTS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && parsed.length > 0) {
        // Auto-deduplicate every read
        const deduped = deduplicateStudents(parsed);
        if (deduped.length !== parsed.length) {
          localStorage.setItem(STUDENTS_KEY, JSON.stringify(deduped));
        }
        return deduped;
      }
    }
  } catch (e) { /* ignore */ }
  // First load — create seeds. Try to get TPC college name for seed data
  const tpcUser = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const college = tpcUser.collegeName || 'Lovely Professional University';
  const seeds = createSeedStudents(college);
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(seeds));
  return seeds;
}

/** Get students filtered by college (for TPC view) */
export function getStudentsByCollege(collegeName) {
  if (!collegeName) return getAllStudents();
  const all = getAllStudents();
  return all.filter(s =>
    (s.collegeName || '').toLowerCase().trim() === collegeName.toLowerCase().trim()
  );
}

export function saveAllStudents(students) {
  const deduped = deduplicateStudents(students);
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(deduped));
}

/** Called when a new student REGISTERS — adds them to the store (no crew result yet) */
export function registerStudent(user) {
  const students = getAllStudents(); // already deduplicated
  const phone = (user.phone || '').trim();
  const name = (user.name || '').trim();
  const college = (user.collegeName || '').trim();

  if (!phone && !name) return;

  // Check if already exists by phone
  if (phone && students.some(s => (s.phone || '').trim() === phone)) {
    // Update existing entry with latest user info
    const idx = students.findIndex(s => (s.phone || '').trim() === phone);
    if (idx >= 0) {
      students[idx] = {
        ...students[idx],
        name: name || students[idx].name,
        collegeName: college || students[idx].collegeName,
        course: user.course || students[idx].course,
        year: user.year || students[idx].year,
        isReal: true,
      };
      saveAllStudents(students);
    }
    return;
  }

  // Check if already exists by name + college
  if (name && name !== 'Student' && college) {
    const nameKey = `${name.toLowerCase()}|${college.toLowerCase()}`;
    const existing = students.findIndex(s =>
      `${(s.name || '').trim().toLowerCase()}|${(s.collegeName || '').trim().toLowerCase()}` === nameKey
    );
    if (existing >= 0) {
      students[existing] = {
        ...students[existing],
        phone: phone || students[existing].phone,
        isReal: true,
      };
      saveAllStudents(students);
      return;
    }
  }

  // New student — add
  students.push({
    phone,
    name: name || 'Student',
    collegeName: college,
    course: user.course || '',
    year: user.year || '',
    journey: { stage: 'skills', appliedCount: 0, interviewCount: 0, offersCount: 0 },
    crewResult: null,
    isReal: true,
    registeredAt: new Date().toISOString(),
  });
  saveAllStudents(students);
}

/** Called ONCE after ALL CrewAI agents complete — upserts student crew result */
export function saveStudentCrewResult(user, crewResult) {
  const students = getAllStudents();
  const phone = user.phone;
  if (!phone) return;

  const idx = students.findIndex(s => s.phone === phone);
  if (idx < 0) return; // Student must be registered first

  const jobs = crewResult.jobMatches || [];
  const ats = crewResult.resumeAnalysis?.atsScore || 0;

  // Calculate journey from job match data
  const offersCount = jobs.filter(j => j.status === 'offered' || j.status === 'offer').length;
  const interviewCount = jobs.filter(j => j.status === 'interview').length;
  const appliedCount = jobs.length;
  let stage = 'skills';
  if (offersCount > 0) stage = 'offers';
  else if (interviewCount > 0) stage = 'interviews';
  else if (appliedCount > 0) stage = 'applications';

  students[idx] = {
    ...students[idx],
    name: user.name || students[idx].name,
    collegeName: user.collegeName || students[idx].collegeName,
    course: user.course || students[idx].course,
    year: user.year || students[idx].year,
    journey: { stage, appliedCount, interviewCount, offersCount },
    crewResult,
    isReal: true,
    updatedAt: new Date().toISOString(),
  };

  saveAllStudents(students);
}

/** Re-seed dummy students for a specific college (called when TPC logs in) */
export function ensureSeedDataForCollege(collegeName) {
  const students = getAllStudents();
  const hasSeedData = students.some(s => s.phone?.startsWith('SEED_'));

  if (hasSeedData) {
    // Update existing seed students' college to match TPC
    let changed = false;
    students.forEach(s => {
      if (s.phone?.startsWith('SEED_') && s.collegeName !== collegeName) {
        s.collegeName = collegeName;
        changed = true;
      }
    });
    if (changed) saveAllStudents(students);
  } else {
    // No seed data — create it
    const seeds = createSeedStudents(collegeName);
    const realStudents = students.filter(s => s.isReal);
    saveAllStudents([...seeds, ...realStudents]);
  }
}

// ── Student Job Actions ──────────────────────────────────────────────────────

export function applyToJob(phone, company, role) {
  if (!phone) return;
  const students = getAllStudents();
  const idx = students.findIndex(s => s.phone === phone);
  if (idx !== -1) {
    const s = students[idx];
    if (s.crewResult?.jobMatches) {
      const job = s.crewResult.jobMatches.find(j => j.company === company && j.role === role);
      if (job && job.status === 'not-applied') {
        job.status = 'applied';
        if (!s.journey) s.journey = { stage: 'applications', appliedCount: 0, interviewCount: 0, offersCount: 0 };
        if (s.journey.stage === 'skills') s.journey.stage = 'applications';
        s.journey.appliedCount = (s.journey.appliedCount || 0) + 1;
        saveAllStudents(students);
      }
    }
  }
}

// ── Analytics Helpers (all take collegeName filter) ──────────────────────────

export function getBatchFunnel(collegeName) {
  const students = getStudentsByCollege(collegeName);
  const total = students.length;
  const applying = students.filter(s => s.journey?.stage !== 'skills').length;
  const interviewing = students.filter(s => s.journey?.stage === 'interviews' || s.journey?.stage === 'offers').length;
  const offers = students.filter(s => s.journey?.stage === 'offers').length;
  return { total, applying, interviewing, offers };
}

export function getRiskStudents(collegeName) {
  const students = getStudentsByCollege(collegeName);
  return students.filter(s => {
    const ats = s.crewResult?.resumeAnalysis?.atsScore || 0;
    const stage = s.journey?.stage || 'skills';
    return ats < 50 || stage === 'skills';
  }).map(s => {
    const ats = s.crewResult?.resumeAnalysis?.atsScore || 0;
    const skills = s.crewResult?.resumeAnalysis?.skills || [];
    const weakSkills = skills.filter(sk => sk.status === 'weak' || sk.status === 'moderate');

    let severity = 'medium', segment = 'Skill-Gap', issue = 'Needs improvement',
        intervention = 'Schedule mentoring session';

    if (ats < 30) {
      severity = 'critical'; segment = 'Low Engagement';
      issue = 'ATS score critically low (' + ats + '%)';
      intervention = 'Mandatory resume overhaul + 1-on-1 coaching';
    } else if (ats < 50) {
      severity = 'high'; segment = 'Skill-Gap';
      issue = weakSkills.length > 0 ? `Weak in: ${weakSkills.map(s => s.name).join(', ')}` : 'Multiple skill gaps detected';
      intervention = 'Assign targeted skill training modules';
    } else {
      severity = 'high'; segment = 'Low Engagement';
      issue = 'Not applying to any companies';
      intervention = 'Push to start applying immediately';
    }

    return {
      ...s, matchProb: ats, severity, segment, issue, intervention,
      daysInactive: Math.floor(Math.random() * 20) + 1,
    };
  }).sort((a, b) => a.matchProb - b.matchProb);
}

export function getAggregateSkills(collegeName) {
  const students = getStudentsByCollege(collegeName);
  const skillMap = {};

  students.forEach(s => {
    const skills = s.crewResult?.resumeAnalysis?.skills || [];
    skills.forEach(sk => {
      const key = sk.name;
      if (!skillMap[key]) skillMap[key] = { skill: key, totalScore: 0, count: 0, students: 0 };
      skillMap[key].totalScore += sk.level || 0;
      skillMap[key].count += 1;
      skillMap[key].students += 1;
    });
  });

  return Object.values(skillMap).map(sk => {
    const avgScore = Math.round(sk.totalScore / sk.count);
    let gap = 'Low';
    if (avgScore < 40) gap = 'Critical';
    else if (avgScore < 55) gap = 'High';
    else if (avgScore < 70) gap = 'Medium';
    return {
      skill: sk.skill, students: sk.students, avgScore, gap,
      trend: avgScore >= 60 ? 'up' : 'down',
      companies: Math.floor(Math.random() * 12) + 5,
    };
  }).sort((a, b) => b.students - a.students);
}

export function getPredictiveClustering(collegeName) {
  const students = getStudentsByCollege(collegeName);
  const ready = students.filter(s => (s.crewResult?.resumeAnalysis?.atsScore || 0) >= 70).length;
  const risky = students.filter(s => {
    const ats = s.crewResult?.resumeAnalysis?.atsScore || 0;
    return ats >= 40 && ats < 70;
  }).length;
  const unprepared = students.filter(s => (s.crewResult?.resumeAnalysis?.atsScore || 0) < 40).length;
  return { ready, risky, unprepared };
}
