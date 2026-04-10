import React, { useState, useEffect } from 'react';
import { Trophy, Plus, Users, Clock, Calendar, Eye, ChevronDown, ChevronUp, Star, MapPin, X, CheckCircle2, User } from 'lucide-react';
import { getHackathons, addHackathon, saveHackathons } from '../data/hackathonStore';

const statusBadge = (status) => {
  const config = {
    'live': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    'completed': 'bg-neutral-700 text-neutral-400 border-neutral-600',
    'upcoming': 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  };
  return <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${config[status] || config['upcoming']}`}>{status === 'live' ? '● Live' : status.charAt(0).toUpperCase() + status.slice(1)}</span>;
};

const applicantStatusBadge = (status) => {
  const config = {
    'submitted': 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    'in-progress': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    'winner': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
    'registered': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  };
  const labels = { 'in-progress': 'In Progress', 'registered': 'Registered' };
  return <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${config[status] || config['registered']}`}>{labels[status] || (status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Registered')}</span>;
};

const CompanyHackathons = () => {
  const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const [hackathons, setHackathons] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [newHack, setNewHack] = useState({ title: '', theme: '', startDate: '', endDate: '', prize: '' });

  // Load from shared store on mount and on focus (to pick up student registrations)
  useEffect(() => {
    setHackathons(getHackathons());

    const onFocus = () => setHackathons(getHackathons());
    window.addEventListener('focus', onFocus);
    // Also poll every 3 seconds to pick up cross-tab changes
    const interval = setInterval(() => setHackathons(getHackathons()), 3000);
    return () => {
      window.removeEventListener('focus', onFocus);
      clearInterval(interval);
    };
  }, []);

  const handlePost = () => {
    if (!newHack.title || !newHack.theme) return;
    const created = {
      id: Date.now(),
      companyName: user.companyName || 'Company',
      companyId: user.companyUniqueId || 'UNKNOWN',
      title: newHack.title,
      status: 'live',
      theme: newHack.theme,
      startDate: newHack.startDate || 'TBD',
      endDate: newHack.endDate || 'TBD',
      prize: newHack.prize || 'TBD',
      registered: 0,
      submissions: 0,
      applicants: [],
    };
    const updated = addHackathon(created);
    setHackathons([...updated]);
    setNewHack({ title: '', theme: '', startDate: '', endDate: '', prize: '' });
    setShowForm(false);
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20"><Trophy className="w-6 h-6 text-indigo-400" /></div>
            Hackathons & Challenges
          </h1>
          <p className="text-neutral-400 text-sm mt-2 ml-14">Host hackathons, review submissions, and fast-track top innovators.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-sm hover:bg-indigo-500 transition flex items-center gap-2 shadow-lg shadow-indigo-600/20">
          <Plus className="w-4 h-4" /> Post New Hackathon
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Hackathons', value: hackathons.length, color: 'indigo' },
          { label: 'Live', value: hackathons.filter(h => h.status === 'live').length, color: 'emerald' },
          { label: 'Total Registrations', value: hackathons.reduce((s, h) => s + (h.applicants?.length || 0), 0), color: 'blue' },
          { label: 'Total Submissions', value: hackathons.reduce((s, h) => s + (h.applicants?.filter(a => a.status === 'submitted' || a.status === 'winner').length || 0), 0), color: 'amber' },
        ].map((stat, i) => (
          <div key={i} className="bg-neutral-800 border border-neutral-700 p-4 rounded-xl flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
              <span className={`text-lg font-black text-${stat.color}-400`}>{stat.value}</span>
            </div>
            <div className="text-xs text-neutral-400 font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Create Hackathon Form */}
      {showForm && (
        <div className="bg-neutral-800 border border-indigo-500/30 p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">Create New Hackathon</h3>
            <button onClick={() => setShowForm(false)} className="text-neutral-400 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input placeholder="Hackathon Title *" value={newHack.title} onChange={(e) => setNewHack({ ...newHack, title: e.target.value })}
              className="bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500" />
            <input placeholder="Prize Details" value={newHack.prize} onChange={(e) => setNewHack({ ...newHack, prize: e.target.value })}
              className="bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500" />
            <input placeholder="Theme / Problem Statement *" value={newHack.theme} onChange={(e) => setNewHack({ ...newHack, theme: e.target.value })}
              className="col-span-2 bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500" />
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-500">Start:</span>
              <input type="date" value={newHack.startDate} onChange={(e) => setNewHack({ ...newHack, startDate: e.target.value })}
                className="flex-1 bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-500">End:</span>
              <input type="date" value={newHack.endDate} onChange={(e) => setNewHack({ ...newHack, endDate: e.target.value })}
                className="flex-1 bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500" />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-5">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-neutral-700 text-neutral-400 rounded-xl text-sm font-medium hover:bg-neutral-700 transition">Cancel</button>
            <button onClick={handlePost} className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/20">Publish Hackathon</button>
          </div>
        </div>
      )}

      {/* Hackathon Cards */}
      <div className="flex flex-col gap-5">
        {hackathons.map((hack) => {
          const isExpanded = expandedId === hack.id;
          return (
            <div key={hack.id} className={`bg-neutral-800 rounded-2xl border overflow-hidden transition-all ${hack.status === 'live' ? 'border-indigo-500/30' : 'border-neutral-700'}`}>
              {/* Card Header */}
              <div className="p-6">
                <div className="flex items-start gap-5">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${hack.status === 'live' ? 'bg-indigo-500/10 border border-indigo-500/20' : 'bg-neutral-700 border border-neutral-600'}`}>
                    <Trophy className={`w-7 h-7 ${hack.status === 'live' ? 'text-indigo-400' : 'text-neutral-400'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-bold text-white">{hack.title}</span>
                      {statusBadge(hack.status)}
                    </div>
                    <p className="text-sm text-neutral-400">{hack.theme}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-neutral-500">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{hack.startDate} → {hack.endDate}</span>
                      <span className="flex items-center gap-1"><Star className="w-3 h-3" />{hack.prize}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 flex-shrink-0">
                    <div className="text-center">
                      <div className="text-xl font-black text-blue-400">{hack.applicants?.length || 0}</div>
                      <div className="text-[10px] text-neutral-500 uppercase font-bold">Registered</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-black text-emerald-400">{hack.applicants?.filter(a => a.status === 'submitted' || a.status === 'winner').length || 0}</div>
                      <div className="text-[10px] text-neutral-500 uppercase font-bold">Submissions</div>
                    </div>
                    <button onClick={() => setExpandedId(isExpanded ? null : hack.id)}
                      className="p-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg transition text-neutral-300">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Expanded: Applicants List */}
              {isExpanded && (
                <div className="border-t border-neutral-700">
                  <div className="p-5 bg-neutral-900/50">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-indigo-400" /> Registered Candidates ({hack.applicants?.length || 0})
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-neutral-400">
                        <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div>Submitted: {hack.applicants?.filter(a => a.status === 'submitted' || a.status === 'winner').length || 0}</span>
                        <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500"></div>In Progress: {hack.applicants?.filter(a => a.status === 'in-progress' || a.status === 'registered').length || 0}</span>
                      </div>
                    </div>

                    {(!hack.applicants || hack.applicants.length === 0) ? (
                      <div className="text-center py-8 text-neutral-500">
                        <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                        <p className="text-sm">No candidates registered yet</p>
                      </div>
                    ) : (
                      <div className="overflow-hidden rounded-xl border border-neutral-700">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-neutral-800 text-neutral-400 text-xs uppercase tracking-wider font-semibold border-b border-neutral-700">
                              <th className="py-3 px-4">#</th>
                              <th className="py-3 px-4">Candidate</th>
                              <th className="py-3 px-4">College</th>
                              <th className="py-3 px-4">Team</th>
                              <th className="py-3 px-4">Project</th>
                              <th className="py-3 px-4 text-center">Status</th>
                              <th className="py-3 px-4 text-center">Score</th>
                              <th className="py-3 px-4 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="text-sm">
                            {hack.applicants.map((a, i) => (
                              <tr key={a.id} className="border-b border-neutral-700/50 hover:bg-neutral-800/50 transition-colors">
                                <td className="py-3 px-4 text-neutral-500 font-medium">{i + 1}</td>
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-lg bg-neutral-700 flex items-center justify-center flex-shrink-0">
                                      <User className="w-3.5 h-3.5 text-neutral-400" />
                                    </div>
                                    <span className="font-semibold text-white">{a.name}</span>
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-neutral-400 text-xs">{a.college}</td>
                                <td className="py-3 px-4 text-neutral-300 text-xs font-medium">{a.team}</td>
                                <td className="py-3 px-4 text-neutral-300 text-xs">{a.project}</td>
                                <td className="py-3 px-4 text-center">{applicantStatusBadge(a.status)}</td>
                                <td className="py-3 px-4 text-center">
                                  {a.score !== null ? (
                                    <span className={`font-bold ${a.score >= 90 ? 'text-emerald-400' : a.score >= 80 ? 'text-blue-400' : 'text-amber-400'}`}>{a.score}</span>
                                  ) : (
                                    <span className="text-neutral-500">—</span>
                                  )}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  {a.status === 'submitted' || a.status === 'winner' ? (
                                    <button className="px-3 py-1.5 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-lg text-xs font-bold hover:bg-indigo-600/30 transition">Review</button>
                                  ) : (
                                    <span className="text-xs text-neutral-500">Pending</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CompanyHackathons;
