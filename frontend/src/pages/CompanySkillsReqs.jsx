import React, { useState } from 'react';
import { Crosshair, Search, Users, TrendingUp, TrendingDown, BarChart3, CheckCircle2, AlertTriangle } from 'lucide-react';

const candidates = [
  { id: 1, name: 'Alex Doe', dept: 'CS', score: 94, skills: { react: 95, node: 88, dsa: 92, sysDesign: 80, sql: 85 }, gap: [], verdict: 'Extend Interview' },
  { id: 2, name: 'Sarah Jenkins', dept: 'IT', score: 88, skills: { react: 90, node: 82, dsa: 85, sysDesign: 45, sql: 78 }, gap: ['System Design'], verdict: 'Waitlist' },
  { id: 3, name: 'David Miller', dept: 'CS', score: 72, skills: { react: 60, node: 75, dsa: 70, sysDesign: 50, sql: 80 }, gap: ['React Router'], verdict: 'Hold for Training' },
  { id: 4, name: 'Priya Sharma', dept: 'ECE', score: 68, skills: { react: 55, node: 60, dsa: 72, sysDesign: 30, sql: 65 }, gap: ['System Design', 'React'], verdict: 'Training Needed' },
  { id: 5, name: 'Ravi Kumar', dept: 'CS', score: 91, skills: { react: 92, node: 90, dsa: 88, sysDesign: 78, sql: 90 }, gap: [], verdict: 'Fast Track' },
  { id: 6, name: 'Neha Iyer', dept: 'IT', score: 65, skills: { react: 50, node: 45, dsa: 68, sysDesign: 35, sql: 72 }, gap: ['React', 'Node.js', 'System Design'], verdict: 'Not Ready' },
];

const reqSkills = [
  { name: 'React.js', key: 'react', weight: 30 },
  { name: 'Node.js', key: 'node', weight: 25 },
  { name: 'DSA', key: 'dsa', weight: 20 },
  { name: 'System Design', key: 'sysDesign', weight: 15 },
  { name: 'SQL', key: 'sql', weight: 10 },
];

const CompanySkillsReqs = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const filtered = candidates.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20"><Crosshair className="w-6 h-6 text-emerald-400" /></div>
            Skills vs Company Requirements
          </h1>
          <p className="text-neutral-400 text-sm mt-2 ml-14">Deep analysis of candidate skills mapped against your job requirements.</p>
        </div>
      </div>

      {/* Required Skills Overview */}
      <div className="bg-neutral-800 border border-neutral-700 p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-emerald-400" /> Your Required Skills (Weighted)</h3>
        <div className="grid grid-cols-5 gap-4">
          {reqSkills.map((skill) => (
            <div key={skill.key} className="p-4 bg-neutral-900 border border-neutral-700 rounded-xl text-center">
              <div className="text-sm font-bold text-white">{skill.name}</div>
              <div className="text-2xl font-black text-emerald-400 mt-1">{skill.weight}%</div>
              <div className="text-[10px] text-neutral-500 uppercase font-bold mt-1">Weight</div>
            </div>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input type="text" placeholder="Search candidates..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-neutral-800 border border-neutral-700 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 text-white" />
      </div>

      {/* Candidate Skill Matrix */}
      <div className="bg-neutral-800 border border-neutral-700 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-neutral-900/50 text-neutral-400 border-b border-neutral-700 uppercase tracking-wider text-xs font-semibold">
              <th className="py-4 px-6">Candidate</th>
              {reqSkills.map((s) => <th key={s.key} className="py-4 px-4 text-center">{s.name}</th>)}
              <th className="py-4 px-6 text-center">Overall</th>
              <th className="py-4 px-6 text-center">Gaps</th>
              <th className="py-4 px-6 text-center">Verdict</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-neutral-700/50 hover:bg-neutral-700/20 transition-colors">
                <td className="py-4 px-6">
                  <div className="font-semibold text-white">{c.name}</div>
                  <div className="text-xs text-neutral-400">{c.dept}</div>
                </td>
                {reqSkills.map((s) => {
                  const val = c.skills[s.key];
                  return (
                    <td key={s.key} className="py-4 px-4 text-center">
                      <div className={`text-sm font-bold ${val >= 80 ? 'text-emerald-400' : val >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>{val}%</div>
                      <div className="w-full h-1.5 bg-neutral-700 rounded-full mt-1 overflow-hidden">
                        <div className={`h-full rounded-full ${val >= 80 ? 'bg-emerald-500' : val >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${val}%` }}></div>
                      </div>
                    </td>
                  );
                })}
                <td className="py-4 px-6 text-center">
                  <span className={`text-lg font-black ${c.score >= 85 ? 'text-emerald-400' : c.score >= 70 ? 'text-amber-400' : 'text-rose-400'}`}>{c.score}%</span>
                </td>
                <td className="py-4 px-6 text-center">
                  {c.gap.length === 0 ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" />
                  ) : (
                    <div className="flex flex-col gap-1 items-center">
                      {c.gap.map((g, i) => <span key={i} className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">{g}</span>)}
                    </div>
                  )}
                </td>
                <td className="py-4 px-6 text-center">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    c.verdict === 'Extend Interview' || c.verdict === 'Fast Track' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                    c.verdict === 'Waitlist' || c.verdict === 'Hold for Training' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                    'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  }`}>{c.verdict}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompanySkillsReqs;
