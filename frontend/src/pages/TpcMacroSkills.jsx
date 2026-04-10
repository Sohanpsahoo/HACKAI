import React, { useState, useEffect } from 'react';
import { Focus, Search, TrendingUp, TrendingDown, BarChart3, Code2, Users, CheckCircle2 } from 'lucide-react';
import { getAggregateSkills, getStudentsByCollege } from '../data/studentDataStore';

const gapColors = {
  'Low': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  'Medium': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'High': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  'Critical': 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

const TpcMacroSkills = () => {
  const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const college = user.collegeName || '';
  const [searchTerm, setSearchTerm] = useState('');
  const [batchSkills, setBatchSkills] = useState([]);
  const [stats, setStats] = useState({ total: 0, tracked: 0, critical: 0, avgProf: 0 });
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const skills = getAggregateSkills(college);
    const students = getStudentsByCollege(college);
    setBatchSkills(skills);
    const avgProf = skills.length > 0 ? Math.round(skills.reduce((a, s) => a + s.avgScore, 0) / skills.length) : 0;
    setStats({ total: students.length, tracked: skills.length, critical: skills.filter(s => s.gap === 'Critical').length, avgProf });
  }, [college]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };
  const filtered = batchSkills.filter(s => s.skill.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl shadow-2xl flex items-center gap-2 animate-pulse">
          <CheckCircle2 className="w-5 h-5" /> <span className="font-bold text-sm">{toast}</span>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
          <div className="p-2 bg-violet-500/10 rounded-xl border border-violet-500/20">
            <Focus className="w-6 h-6 text-violet-400" />
          </div>
          Macro View: Batch Skill Analytics
        </h1>
        <p className="text-slate-500 text-sm mt-2 ml-14">Aggregated skill proficiency across {stats.total} students — powered by CrewAI analysis.</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Total Students', value: stats.total, color: 'violet' },
          { icon: Code2, label: 'Skills Tracked', value: stats.tracked, color: 'blue' },
          { icon: TrendingDown, label: 'Critical Gaps', value: stats.critical, color: 'rose' },
          { icon: BarChart3, label: 'Avg. Proficiency', value: stats.avgProf + '%', color: 'amber' },
        ].map((stat, i) => (
          <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center gap-3 backdrop-blur-sm">
            <div className={`w-10 h-10 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
              <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-medium">{stat.label}</div>
              <div className="text-lg font-bold text-white">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input type="text" placeholder="Search skills..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/40" />
      </div>

      <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden backdrop-blur-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.03] text-slate-500 text-xs border-b border-white/5 font-bold uppercase tracking-wider">
              <th className="py-4 px-6">Skill</th>
              <th className="py-4 px-6 text-center">Students Proficient</th>
              <th className="py-4 px-6">Avg. Score</th>
              <th className="py-4 px-6 text-center">Trend</th>
              <th className="py-4 px-6 text-center">Gap Level</th>
              <th className="py-4 px-6 text-center">Companies Requiring</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="py-8 text-center text-slate-500">No skills data yet. Students need to upload resumes.</td></tr>
            )}
            {filtered.map((skill, i) => (
              <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                <td className="py-4 px-6"><div className="font-bold text-white">{skill.skill}</div></td>
                <td className="py-4 px-6 text-center">
                  <span className="font-semibold text-slate-300">{skill.students}</span>
                  <span className="text-slate-500 text-xs"> / {stats.total}</span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${skill.avgScore >= 65 ? 'bg-emerald-500' : skill.avgScore >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${skill.avgScore}%` }}></div>
                    </div>
                    <span className={`text-sm font-bold ${skill.avgScore >= 65 ? 'text-emerald-400' : skill.avgScore >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>{skill.avgScore}%</span>
                  </div>
                </td>
                <td className="py-4 px-6 text-center">
                  {skill.trend === 'up' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 text-xs font-bold"><TrendingUp className="w-4 h-4" /> Improving</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-400 text-xs font-bold"><TrendingDown className="w-4 h-4" /> Declining</span>
                  )}
                </td>
                <td className="py-4 px-6 text-center">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${gapColors[skill.gap]}`}>{skill.gap}</span>
                </td>
                <td className="py-4 px-6 text-center">
                  <span className="font-bold text-violet-400">{skill.companies}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white/5 p-6 rounded-2xl border border-rose-500/20 backdrop-blur-sm">
          <h3 className="text-lg font-bold text-rose-400 mb-3 flex items-center gap-2"><TrendingDown className="w-5 h-5" /> Critical Gaps to Address</h3>
          <div className="space-y-3">
            {batchSkills.filter(s => s.gap === 'Critical').map((s, i) => (
              <div key={i} className="p-3 bg-rose-500/5 border border-rose-500/15 rounded-lg flex items-center justify-between">
                <div><div className="font-bold text-white text-sm">{s.skill}</div><div className="text-xs text-slate-500">Only {s.avgScore}% avg proficiency - {s.students} students</div></div>
                <button onClick={() => showToast(`Training assigned for ${s.skill}`)} className="px-3 py-1.5 bg-rose-600 text-white text-xs font-bold rounded-lg hover:bg-rose-700 transition">Assign Training</button>
              </div>
            ))}
            {batchSkills.filter(s => s.gap === 'Critical').length === 0 && (
              <div className="text-center py-4 text-slate-500 text-sm">No critical gaps detected!</div>
            )}
          </div>
        </div>
        <div className="bg-white/5 p-6 rounded-2xl border border-emerald-500/20 backdrop-blur-sm">
          <h3 className="text-lg font-bold text-emerald-400 mb-3 flex items-center gap-2"><TrendingUp className="w-5 h-5" /> Batch Strengths</h3>
          <div className="space-y-3">
            {batchSkills.filter(s => s.gap === 'Low').map((s, i) => (
              <div key={i} className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-lg flex items-center justify-between">
                <div><div className="font-bold text-white text-sm">{s.skill}</div><div className="text-xs text-slate-500">{s.avgScore}% avg proficiency - {s.companies} companies hiring</div></div>
                <span className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-lg border border-emerald-500/20">Strong</span>
              </div>
            ))}
            {batchSkills.filter(s => s.gap === 'Low').length === 0 && (
              <div className="text-center py-4 text-slate-500 text-sm">No strong skills detected yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TpcMacroSkills;
