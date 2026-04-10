import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Sparkles, Users, User, Crosshair, Trophy } from 'lucide-react';

const CompanyDashboard = () => {
  const context = useOutletContext() || {};
  const user = context.user || JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const setShowProfile = context.setShowProfile || (() => {});

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-8">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 p-5 rounded-2xl border border-emerald-500/20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-white">Welcome, {user.companyName || 'Company'}! 🏢</h2>
            <p className="text-neutral-400 text-sm mt-0.5">Company ID: {user.companyUniqueId}</p>
          </div>
          <button onClick={() => setShowProfile(true)} className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl transition-all text-sm font-medium flex items-center gap-2">
            <User className="w-4 h-4" /> View Profile
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-neutral-800 border border-emerald-500/30 p-6 rounded-2xl flex flex-col gap-1 relative overflow-hidden col-span-2">
          <div className="absolute right-4 bottom-4 opacity-10"><Sparkles className="w-24 h-24 text-emerald-400" /></div>
          <span className="text-emerald-400 font-bold text-sm tracking-wide uppercase">AI Recommendation Engine</span>
          <span className="text-3xl font-bold text-white tracking-tight mt-1">98.5% Efficiency</span>
          <span className="text-xs text-neutral-400 mt-2">CrewAI predicts placement probability and matches candidate skills directly.</span>
        </div>
        <div className="bg-neutral-800 border border-neutral-700 p-6 rounded-2xl flex flex-col gap-1">
          <span className="text-neutral-400 font-medium text-sm">Total Pooled Students</span>
          <span className="text-3xl font-bold text-white tracking-tight">1,248</span>
        </div>
        <div className="bg-neutral-800 border border-neutral-700 p-6 rounded-2xl flex flex-col gap-1">
          <span className="text-neutral-400 font-medium text-sm">Actionable Matches</span>
          <span className="text-3xl font-bold text-emerald-400 tracking-tight mt-1">112</span>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-neutral-800 border border-neutral-700 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-neutral-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
              <Users className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">AI Matchmaker Leaderboard</h3>
              <p className="text-sm text-neutral-400">Top candidates ranked by Selection Probability & Skill Overlap.</p>
            </div>
          </div>
          <Link to="/company/skills-reqs" className="text-sm text-emerald-400 font-bold hover:text-emerald-300 transition">View Full Dashboard →</Link>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-neutral-900/50 text-neutral-400 border-b border-neutral-700 uppercase tracking-wider text-xs font-semibold">
              <th className="py-4 px-6 w-16 text-center">Rank</th>
              <th className="py-4 px-6">Candidate</th>
              <th className="py-4 px-6">Selection Chance</th>
              <th className="py-4 px-6">Skills Gap</th>
              <th className="py-4 px-6 text-center">AI Verdict</th>
              <th className="py-4 px-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {[
              { rank: 1, name: 'Alex Doe', dept: 'CS • 4 Projects', chance: 94, gap: null, verdict: 'Extend Interview', action: 'Auto-Schedule', rankColor: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/20' },
              { rank: 2, name: 'Sarah Jenkins', dept: 'IT • Previous internship', chance: 88, gap: 'System Design', verdict: 'Waitlist', action: 'View Profile', rankColor: 'bg-slate-400/20 text-slate-300' },
              { rank: 3, name: 'David Miller', dept: 'CS • High Aptitude', chance: 72, gap: 'React Router', verdict: 'Hold for Training', action: 'View Profile', rankColor: 'bg-amber-700/20 text-amber-500' },
            ].map((c) => (
              <tr key={c.rank} className="border-b border-neutral-700/50 hover:bg-neutral-700/30 transition-colors">
                <td className="py-4 px-6 text-center"><span className={`w-8 h-8 rounded font-bold flex items-center justify-center mx-auto ${c.rankColor}`}>{c.rank}</span></td>
                <td className="py-4 px-6"><div className="font-semibold text-white">{c.name}</div><div className="text-xs text-neutral-400 mt-1">{c.dept}</div></td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-24 bg-neutral-700 rounded-full h-2"><div className={`h-2 rounded-full ${c.chance >= 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${c.chance}%` }}></div></div>
                    <span className={`font-bold text-sm ${c.chance >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>{c.chance}%</span>
                  </div>
                </td>
                <td className="py-4 px-6">{c.gap ? <span className="text-amber-400 text-xs font-bold border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 rounded">{c.gap}</span> : <span className="text-emerald-400 text-xs font-bold border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 rounded">None</span>}</td>
                <td className="py-4 px-6 text-center"><span className="text-xs font-bold px-3 py-1 bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 rounded-full">&quot;{c.verdict}&quot;</span></td>
                <td className="py-4 px-6 text-right">
                  {c.rank === 1 ? (
                    <button className="px-4 py-1.5 bg-white text-black text-xs font-bold rounded hover:bg-neutral-200 transition">{c.action}</button>
                  ) : (
                    <button className="px-4 py-1.5 bg-transparent border border-neutral-600 text-white text-xs font-bold rounded hover:bg-neutral-700 transition">{c.action}</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-6">
        <Link to="/company/hackathons" className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/30 p-6 rounded-2xl flex flex-col relative overflow-hidden group hover:border-indigo-500/60 transition-colors">
          <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-500/20 blur-3xl rounded-full"></div>
          <div className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">Hackathons</div>
          <h4 className="text-xl font-bold text-white mb-2">{user.companyName || 'Company'} Innovation Challenge</h4>
          <p className="text-sm text-neutral-400 mb-6 max-w-sm">Host hackathons, view submissions, and fast-track top innovators.</p>
          <span className="text-indigo-400 text-sm font-bold hover:text-indigo-300 mt-auto">Manage Hackathons →</span>
        </Link>
        <Link to="/company/active-listings" className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 border border-emerald-500/30 p-6 rounded-2xl flex flex-col relative overflow-hidden group hover:border-emerald-500/60 transition-colors">
          <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/20 blur-3xl rounded-full"></div>
          <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">Active Listings</div>
          <h4 className="text-xl font-bold text-white mb-2">Job Postings & Requirements</h4>
          <p className="text-sm text-neutral-400 mb-6 max-w-sm">Manage your active job listings and track application pipelines.</p>
          <span className="text-emerald-400 text-sm font-bold hover:text-emerald-300 mt-auto">View Listings →</span>
        </Link>
      </div>
    </div>
  );
};

export default CompanyDashboard;
