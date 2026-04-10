import React, { useState, useEffect } from 'react';
import { Layers, Search, Building2, MapPin, Clock, Briefcase, CheckCircle2, X, Plus } from 'lucide-react';
import { getStudentsByCollege } from '../data/studentDataStore';

const COMPANY_KEY = 'hackai_company_reqs';

const seedCompanies = [
  { id: 1, name: 'Google', role: 'Frontend SDE Intern', location: 'Bangalore', deadline: '5 days left', openings: 3, type: 'Internship', skills: ['React.js', 'JavaScript', 'Data Structures'], minCGPA: 7.5, status: 'active' },
  { id: 2, name: 'Amazon', role: 'SDE I', location: 'Hyderabad', deadline: '3 days left', openings: 5, type: 'Full-time', skills: ['DSA', 'System Design', 'Java/C++'], minCGPA: 7.0, status: 'active' },
  { id: 3, name: 'Microsoft', role: 'Software Engineer Intern', location: 'Noida', deadline: '8 days left', openings: 4, type: 'Internship', skills: ['C++', 'Algorithms', 'OS'], minCGPA: 8.0, status: 'active' },
  { id: 4, name: 'Stripe', role: 'React Developer', location: 'Remote', deadline: '12 days left', openings: 2, type: 'Full-time', skills: ['React.js', 'TypeScript', 'Node.js'], minCGPA: 7.0, status: 'active' },
  { id: 5, name: 'Razorpay', role: 'Full Stack Developer', location: 'Bangalore', deadline: 'Completed', openings: 3, type: 'Full-time', skills: ['React.js', 'Node.js', 'MongoDB'], minCGPA: 6.5, status: 'completed' },
  { id: 6, name: 'Flipkart', role: 'Backend Engineer', location: 'Bangalore', deadline: '6 days left', openings: 6, type: 'Full-time', skills: ['Java', 'Spring Boot', 'SQL'], minCGPA: 7.0, status: 'active' },
];

function getCompanies() {
  try { const stored = localStorage.getItem(COMPANY_KEY); if (stored) return JSON.parse(stored); } catch (e) {}
  localStorage.setItem(COMPANY_KEY, JSON.stringify(seedCompanies));
  return [...seedCompanies];
}

function saveCompanies(list) { localStorage.setItem(COMPANY_KEY, JSON.stringify(list)); }

function getEligibleCount(companySkills, college) {
  const students = getStudentsByCollege(college);
  return students.filter(s => {
    const studentSkills = (s.crewResult?.resumeAnalysis?.skills || []).map(sk => sk.name.toLowerCase());
    return companySkills.some(cs => studentSkills.some(ss => ss.includes(cs.toLowerCase()) || cs.toLowerCase().includes(ss)));
  }).length;
}

const TpcCompanyReqs = () => {
  const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const college = user.collegeName || '';
  const [companies, setCompanies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [newCompany, setNewCompany] = useState({ name: '', role: '', location: '', deadline: '', openings: 1, type: 'Full-time', skills: '', minCGPA: 7.0 });

  useEffect(() => { setCompanies(getCompanies()); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const handleAddCompany = () => {
    const company = { id: Date.now(), ...newCompany, openings: parseInt(newCompany.openings) || 1, minCGPA: parseFloat(newCompany.minCGPA) || 7.0, skills: newCompany.skills.split(',').map(s => s.trim()).filter(Boolean), status: 'active' };
    const updated = [company, ...companies];
    setCompanies(updated);
    saveCompanies(updated);
    setShowAddModal(false);
    setNewCompany({ name: '', role: '', location: '', deadline: '', openings: 1, type: 'Full-time', skills: '', minCGPA: 7.0 });
    showToast(`${company.name} added successfully!`);
  };

  const filtered = companies.filter(c => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    if (searchTerm && !c.name.toLowerCase().includes(searchTerm.toLowerCase()) && !c.role.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const totalOpenings = companies.reduce((s, c) => s + (c.openings || 0), 0);
  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/40";

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl shadow-2xl flex items-center gap-2 animate-pulse">
          <CheckCircle2 className="w-5 h-5" /> <span className="font-bold text-sm">{toast}</span>
        </div>
      )}

      {/* Add Company Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1a1a2e] rounded-2xl p-6 w-full max-w-lg shadow-2xl border border-violet-500/20">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-violet-400" /> Add Company Requirement
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Company Name *</label>
                  <input type="text" value={newCompany.name} onChange={e => setNewCompany({ ...newCompany, name: e.target.value })}
                    className={inputClass} placeholder="e.g., Google" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Role *</label>
                  <input type="text" value={newCompany.role} onChange={e => setNewCompany({ ...newCompany, role: e.target.value })}
                    className={inputClass} placeholder="e.g., SDE Intern" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Location</label>
                  <input type="text" value={newCompany.location} onChange={e => setNewCompany({ ...newCompany, location: e.target.value })}
                    className={inputClass} placeholder="e.g., Bangalore / Remote" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Deadline</label>
                  <input type="text" value={newCompany.deadline} onChange={e => setNewCompany({ ...newCompany, deadline: e.target.value })}
                    className={inputClass} placeholder="e.g., 5 days left" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Openings</label>
                  <input type="number" value={newCompany.openings} onChange={e => setNewCompany({ ...newCompany, openings: e.target.value })}
                    className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Type</label>
                  <select value={newCompany.type} onChange={e => setNewCompany({ ...newCompany, type: e.target.value })}
                    className={inputClass}>
                    <option value="Full-time">Full-time</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Min CGPA</label>
                  <input type="number" step="0.1" value={newCompany.minCGPA} onChange={e => setNewCompany({ ...newCompany, minCGPA: e.target.value })}
                    className={inputClass} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Required Skills (comma-separated)</label>
                <input type="text" value={newCompany.skills} onChange={e => setNewCompany({ ...newCompany, skills: e.target.value })}
                  className={inputClass} placeholder="e.g., React.js, Node.js, DSA" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2.5 border border-white/10 text-slate-400 rounded-xl text-sm hover:bg-white/5 transition">Cancel</button>
              <button onClick={handleAddCompany} disabled={!newCompany.name || !newCompany.role}
                className="px-6 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700 transition disabled:opacity-50">
                Add Company
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20">
              <Layers className="w-6 h-6 text-blue-400" />
            </div>
            Company Requirements & Matching
          </h1>
          <p className="text-slate-500 text-sm mt-2 ml-14">Track company requirements and match against student skill profiles.</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="px-5 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-violet-600/20 hover:bg-violet-700 transition flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Company
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Active Companies', value: companies.filter(c => c.status === 'active').length, color: 'blue' },
          { label: 'Total Openings', value: totalOpenings, color: 'violet' },
          { label: 'Total Companies', value: companies.length, color: 'slate' },
          { label: 'Completed Drives', value: companies.filter(c => c.status === 'completed').length, color: 'emerald' },
        ].map((stat, i) => (
          <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center gap-3 backdrop-blur-sm">
            <div className={`w-10 h-10 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
              <span className={`text-lg font-black text-${stat.color}-400`}>{stat.value}</span>
            </div>
            <div className="text-xs text-slate-400 font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Search companies or roles..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/40" />
        </div>
        <div className="flex items-center gap-2">
          {['all', 'active', 'completed'].map((f) => (
            <button key={f} onClick={() => setStatusFilter(f)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all capitalize ${
                statusFilter === f ? 'bg-violet-500/15 text-violet-300 border-violet-500/20' : 'text-slate-500 border-white/10 hover:border-white/20'
              }`}>{f === 'all' ? 'All' : f}</button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {filtered.map((company) => {
          const eligible = getEligibleCount(company.skills || [], college);
          return (
            <div key={company.id} className={`bg-white/5 p-6 rounded-2xl border backdrop-blur-sm transition hover:bg-white/[0.07] ${company.status === 'completed' ? 'border-white/5 opacity-60' : 'border-white/10'}`}>
              <div className="flex items-start gap-5">
                <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-7 h-7 text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg font-bold text-white">{company.name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${company.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-white/5 text-slate-500 border-white/10'}`}>
                      {company.status === 'active' ? '● Active' : 'Completed'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-blue-500/10 text-blue-400 border-blue-500/20">{company.type}</span>
                  </div>
                  <div className="text-sm text-slate-300 font-medium">{company.role}</div>
                  <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{company.location}</span>
                    <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{company.openings} openings</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{company.deadline}</span>
                    <span>Min CGPA: {company.minCGPA}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-3">
                    {(company.skills || []).map((s, i) => (
                      <span key={i} className="px-2.5 py-1 bg-violet-500/10 text-violet-300 text-xs font-medium rounded-lg border border-violet-500/20">{s}</span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-6 flex-shrink-0">
                  <div className="text-center">
                    <div className="text-lg font-black text-blue-400">{eligible}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Eligible</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-black text-violet-400">{Math.round(eligible * 0.65)}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Applied</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-black text-emerald-400">{Math.round(eligible * 0.2)}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Shortlisted</div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TpcCompanyReqs;
