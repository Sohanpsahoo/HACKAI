import React, { useState, useEffect } from 'react';
import { Users, Search, User, TrendingUp, Briefcase, X, BookOpen, AlertTriangle, CheckCircle2, Star, Target } from 'lucide-react';
import { getStudentsByCollege } from '../data/studentDataStore';

const stageConfig = {
  skills: { label: 'Building Skills', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
  applications: { label: 'Applying', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  interviews: { label: 'Interviewing', color: 'bg-violet-500/10 text-violet-400 border-violet-500/20' },
  offers: { label: 'Has Offers', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
};

const TpcStudentList = () => {
  const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const college = user.collegeName || '';
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStage, setFilterStage] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    setStudents(getStudentsByCollege(college));
  }, [college]);

  const filtered = students.filter(s => {
    if (filterStage !== 'all' && s.journey?.stage !== filterStage) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (s.name || '').toLowerCase().includes(q) || (s.collegeName || '').toLowerCase().includes(q);
    }
    return true;
  });

  const avgATS = students.length > 0
    ? Math.round(students.reduce((a, s) => a + (s.crewResult?.resumeAnalysis?.atsScore || 0), 0) / students.length)
    : 0;

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      {/* Student Detail Panel */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedStudent(null)} />
          <div className="relative w-[500px] h-full bg-[#1a1a2e] border-l border-violet-500/20 shadow-2xl overflow-y-auto p-8">
            <button onClick={() => setSelectedStudent(null)} className="absolute top-6 right-6 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-2xl font-black text-white">
                {selectedStudent.name?.charAt(0) || 'S'}
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white">{selectedStudent.name}</h2>
                <p className="text-sm text-slate-400">{selectedStudent.collegeName} | {selectedStudent.course} | {selectedStudent.year}</p>
                {selectedStudent.isReal && <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full">Real Student</span>}
              </div>
            </div>

            {/* ATS Score */}
            <div className="p-4 bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 rounded-xl border border-violet-500/20 mb-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-violet-400 font-bold uppercase">ATS Compatibility Score</div>
                <div className="text-sm text-slate-400 mt-0.5">CrewAI Resume Analysis</div>
              </div>
              <div className="text-3xl font-black text-violet-400">{selectedStudent.crewResult?.resumeAnalysis?.atsScore || 0}</div>
            </div>

            {/* Journey */}
            <div className="mb-5">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2"><Target className="w-4 h-4 text-violet-400" /> Placement Journey</h3>
              <div className="flex gap-2">
                {['skills', 'applications', 'interviews', 'offers'].map((stage) => {
                  const active = selectedStudent.journey?.stage === stage ||
                    (['applications', 'interviews', 'offers'].includes(selectedStudent.journey?.stage) && stage === 'skills') ||
                    (['interviews', 'offers'].includes(selectedStudent.journey?.stage) && stage === 'applications') ||
                    (selectedStudent.journey?.stage === 'offers' && stage === 'interviews');
                  return (
                    <div key={stage} className={`flex-1 p-2 rounded-lg text-center text-xs font-bold border ${active ? 'bg-violet-500/10 text-violet-300 border-violet-500/20' : 'bg-white/5 text-slate-600 border-white/5'}`}>
                      {stageConfig[stage]?.label || stage}
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-3 gap-3 mt-3">
                <div className="text-center p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <div className="text-lg font-black text-blue-400">{selectedStudent.journey?.appliedCount || 0}</div>
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Applied</div>
                </div>
                <div className="text-center p-2 bg-violet-500/10 rounded-lg border border-violet-500/20">
                  <div className="text-lg font-black text-violet-400">{selectedStudent.journey?.interviewCount || 0}</div>
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Interviews</div>
                </div>
                <div className="text-center p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                  <div className="text-lg font-black text-emerald-400">{selectedStudent.journey?.offersCount || 0}</div>
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Offers</div>
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="mb-5">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-blue-400" /> Skill Proficiency</h3>
              <div className="space-y-2">
                {(selectedStudent.crewResult?.resumeAnalysis?.skills || []).map((sk, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs font-medium text-slate-300 w-28 truncate">{sk.name}</span>
                    <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${sk.level >= 70 ? 'bg-emerald-500' : sk.level >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${sk.level}%` }}></div>
                    </div>
                    <span className={`text-xs font-bold w-10 text-right ${sk.level >= 70 ? 'text-emerald-400' : sk.level >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>{sk.level}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Coach Tips */}
            {(selectedStudent.crewResult?.coachTips || []).length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4 text-amber-400" /> AI Coaching Tips</h3>
                <div className="space-y-2">
                  {selectedStudent.crewResult.coachTips.map((tip, i) => (
                    <div key={i} className="p-3 bg-amber-500/5 border border-amber-500/15 rounded-lg">
                      <div className="text-xs font-bold text-amber-400 uppercase">{tip.category} | {tip.priority}</div>
                      <div className="text-sm text-slate-300 mt-0.5">{tip.tip}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
          <div className="p-2 bg-violet-500/10 rounded-xl border border-violet-500/20">
            <Users className="w-6 h-6 text-violet-400" />
          </div>
          Student Directory
        </h1>
        <p className="text-slate-500 text-sm mt-2 ml-14">All registered students with AI-powered placement insights. Click any student for full details.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: 'Total Students', value: students.length, color: 'violet' },
          { label: 'Avg ATS Score', value: avgATS + '%', color: 'blue' },
          { label: 'Building Skills', value: students.filter(s => s.journey?.stage === 'skills').length, color: 'slate' },
          { label: 'Interviewing', value: students.filter(s => s.journey?.stage === 'interviews').length, color: 'amber' },
          { label: 'With Offers', value: students.filter(s => s.journey?.stage === 'offers').length, color: 'emerald' },
        ].map((stat, i) => (
          <div key={i} className="bg-white/5 p-3 rounded-xl border border-white/10 flex items-center gap-3 backdrop-blur-sm">
            <div className={`w-9 h-9 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
              <span className={`text-base font-black text-${stat.color}-400`}>{stat.value}</span>
            </div>
            <div className="text-[11px] text-slate-400 font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Search by name or college..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/40" />
        </div>
        <div className="flex items-center gap-2">
          {['all', 'skills', 'applications', 'interviews', 'offers'].map((f) => (
            <button key={f} onClick={() => setFilterStage(f)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all capitalize ${
                filterStage === f ? 'bg-violet-500/15 text-violet-300 border-violet-500/20' : 'text-slate-500 border-white/10 hover:border-white/20'
              }`}>{f === 'all' ? 'All' : stageConfig[f]?.label || f}</button>
          ))}
        </div>
      </div>

      {/* Student Table */}
      <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden backdrop-blur-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.03] text-slate-500 text-xs border-b border-white/5 font-bold uppercase tracking-wider">
              <th className="py-4 px-6">Student</th>
              <th className="py-4 px-6">College</th>
              <th className="py-4 px-6 text-center">ATS Score</th>
              <th className="py-4 px-6 text-center">Stage</th>
              <th className="py-4 px-6 text-center">Applied</th>
              <th className="py-4 px-6 text-center">Interviews</th>
              <th className="py-4 px-6 text-center">Offers</th>
              <th className="py-4 px-6 text-center">Top Skills</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="py-8 text-center text-slate-500">No students found.</td></tr>
            )}
            {filtered.map((s, i) => {
              const ats = s.crewResult?.resumeAnalysis?.atsScore || 0;
              const skills = s.crewResult?.resumeAnalysis?.skills || [];
              const topSkills = skills.sort((a, b) => b.level - a.level).slice(0, 3);
              const stage = s.journey?.stage || 'skills';
              return (
                <tr key={i} className="border-b border-white/5 hover:bg-violet-500/5 cursor-pointer transition-colors" onClick={() => setSelectedStudent(s)}>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-sm">
                        {s.name?.charAt(0) || 'S'}
                      </div>
                      <div>
                        <div className="font-bold text-white">{s.name}</div>
                        <div className="text-xs text-slate-500">{s.course} | {s.year}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-400">{s.collegeName}</td>
                  <td className="py-4 px-6 text-center">
                    <span className={`text-lg font-black ${ats >= 70 ? 'text-emerald-400' : ats >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>{ats}</span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${stageConfig[stage]?.color || ''}`}>
                      {stageConfig[stage]?.label || stage}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center font-semibold text-blue-400">{s.journey?.appliedCount || 0}</td>
                  <td className="py-4 px-6 text-center font-semibold text-violet-400">{s.journey?.interviewCount || 0}</td>
                  <td className="py-4 px-6 text-center font-semibold text-emerald-400">{s.journey?.offersCount || 0}</td>
                  <td className="py-4 px-6">
                    <div className="flex gap-1 flex-wrap">
                      {topSkills.map((sk, j) => (
                        <span key={j} className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                          sk.level >= 70 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          sk.level >= 50 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}>{sk.name}</span>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TpcStudentList;
