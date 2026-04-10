import React, { useState, useEffect } from 'react';
import { Trophy, Calendar, Star, Building2, Users, CheckCircle2, Clock, ChevronRight, Sparkles, X } from 'lucide-react';
import { getHackathons, registerForHackathon, isStudentRegistered } from '../data/hackathonStore';

const StudentHackathons = () => {
  const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const [hackathons, setHackathons] = useState([]);
  const [showRegisterModal, setShowRegisterModal] = useState(null);
  const [regForm, setRegForm] = useState({ team: '', project: '' });
  const [justRegistered, setJustRegistered] = useState(null);

  useEffect(() => {
    setHackathons(getHackathons());
  }, []);

  const handleRegister = (hackId) => {
    const studentInfo = {
      name: user.name || 'Student',
      collegeName: user.collegeName || 'N/A',
      phone: user.phone || `phone_${Date.now()}`,
      team: regForm.team || 'Solo',
      project: regForm.project || 'TBD',
    };
    const updated = registerForHackathon(hackId, studentInfo);
    setHackathons([...updated]);
    setShowRegisterModal(null);
    setRegForm({ team: '', project: '' });
    setJustRegistered(hackId);
    setTimeout(() => setJustRegistered(null), 3000);
  };

  const isRegistered = (hackId) => {
    return isStudentRegistered(hackId, user.phone);
  };

  const liveHackathons = hackathons.filter(h => h.status === 'live');
  const upcomingHackathons = hackathons.filter(h => h.status === 'upcoming');
  const completedHackathons = hackathons.filter(h => h.status === 'completed');

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-xl border border-indigo-500/20">
            <Trophy className="w-6 h-6 text-indigo-400" />
          </div>
          Hackathons & Challenges
        </h1>
        <p className="text-slate-400 text-sm mt-2 ml-14">Browse company-hosted hackathons and register to showcase your skills.</p>
      </div>

      {/* Success Toast */}
      {justRegistered && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl shadow-2xl shadow-emerald-600/30 flex items-center gap-3 animate-pulse">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-bold text-sm">You have been registered successfully!</span>
        </div>
      )}

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-panel p-4 rounded-xl border border-indigo-500/20 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="text-xl font-black text-white">{liveHackathons.length}</div>
            <div className="text-[11px] text-slate-400 font-medium">Live Now</div>
          </div>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
            <Clock className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <div className="text-xl font-black text-white">{upcomingHackathons.length}</div>
            <div className="text-[11px] text-slate-400 font-medium">Upcoming</div>
          </div>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-xl font-black text-white">{hackathons.filter(h => isRegistered(h.id)).length}</div>
            <div className="text-[11px] text-slate-400 font-medium">Your Registrations</div>
          </div>
        </div>
      </div>

      {/* Live Hackathons */}
      {liveHackathons.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> Live Hackathons
          </h2>
          <div className="flex flex-col gap-4">
            {liveHackathons.map((hack) => {
              const registered = isRegistered(hack.id);
              return (
                <div key={hack.id} className={`glass-panel p-6 rounded-2xl border transition-all ${registered ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-indigo-500/30 hover:border-indigo-500/50'}`}>
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                      <Trophy className="w-7 h-7 text-indigo-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg font-bold text-white">{hack.title}</span>
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold border bg-emerald-500/10 text-emerald-400 border-emerald-500/30">● Live</span>
                        {registered && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold border bg-blue-500/10 text-blue-400 border-blue-500/30 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Registered
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 mb-2">{hack.theme}</p>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{hack.companyName || 'Company'}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{hack.startDate} → {hack.endDate}</span>
                        <span className="flex items-center gap-1"><Star className="w-3 h-3" />{hack.prize}</span>
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{hack.applicants?.length || 0} participants</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {registered ? (
                        <div className="px-5 py-2.5 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-sm font-bold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> Registered
                        </div>
                      ) : (
                        <button
                          onClick={() => setShowRegisterModal(hack.id)}
                          className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2"
                        >
                          Register Now <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming Hackathons */}
      {upcomingHackathons.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-400" /> Upcoming Hackathons
          </h2>
          <div className="flex flex-col gap-4">
            {upcomingHackathons.map((hack) => {
              const registered = isRegistered(hack.id);
              return (
                <div key={hack.id} className={`glass-panel p-6 rounded-2xl border transition-all ${registered ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-slate-800 hover:border-blue-500/30'}`}>
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <Trophy className="w-7 h-7 text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg font-bold text-white">{hack.title}</span>
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold border bg-blue-500/10 text-blue-400 border-blue-500/30">Upcoming</span>
                        {registered && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold border bg-emerald-500/10 text-emerald-400 border-emerald-500/30 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Registered
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 mb-2">{hack.theme}</p>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{hack.companyName || 'Company'}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{hack.startDate} → {hack.endDate}</span>
                        <span className="flex items-center gap-1"><Star className="w-3 h-3" />{hack.prize}</span>
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{hack.applicants?.length || 0} participants</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {registered ? (
                        <div className="px-5 py-2.5 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-sm font-bold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> Registered
                        </div>
                      ) : (
                        <button
                          onClick={() => setShowRegisterModal(hack.id)}
                          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
                        >
                          Pre-Register <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Completed Hackathons */}
      {completedHackathons.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2 opacity-60">
            <CheckCircle2 className="w-4 h-4 text-slate-400" /> Past Hackathons
          </h2>
          <div className="flex flex-col gap-4">
            {completedHackathons.map((hack) => (
              <div key={hack.id} className="glass-panel p-5 rounded-2xl border border-slate-800 opacity-60">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0">
                    <Trophy className="w-6 h-6 text-slate-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-base font-bold text-white">{hack.title}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-neutral-800 text-slate-400 border-slate-700">Completed</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>{hack.companyName || 'Company'}</span>
                      <span>{hack.startDate} → {hack.endDate}</span>
                      <span>{hack.applicants?.length || 0} participants</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {hackathons.length === 0 && (
        <div className="text-center py-16">
          <Trophy className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">No Hackathons Available</h3>
          <p className="text-slate-400 text-sm">Companies have not posted any hackathons yet. Check back soon!</p>
        </div>
      )}

      {/* Registration Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-indigo-400" /> Register for Hackathon
              </h3>
              <button onClick={() => setShowRegisterModal(null)} className="text-slate-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Auto-filled info */}
              <div className="p-4 bg-slate-800/60 border border-slate-700/50 rounded-xl">
                <div className="text-xs text-slate-400 uppercase tracking-wider font-bold mb-2">Your Details (Auto-filled)</div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><span className="text-slate-500">Name:</span> <span className="text-white font-medium">{user.name || 'N/A'}</span></div>
                  <div><span className="text-slate-500">College:</span> <span className="text-white font-medium">{user.collegeName || 'N/A'}</span></div>
                  <div><span className="text-slate-500">Course:</span> <span className="text-white font-medium">{user.course || 'N/A'}</span></div>
                  <div><span className="text-slate-500">Year:</span> <span className="text-white font-medium">{user.year || 'N/A'}</span></div>
                </div>
              </div>

              {/* Team Name */}
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">Team Name (Optional)</label>
                <input
                  type="text"
                  value={regForm.team}
                  onChange={(e) => setRegForm({ ...regForm, team: e.target.value })}
                  placeholder="e.g., CodeCraft, Team Alpha (leave blank for Solo)"
                  className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 transition-all"
                />
              </div>

              {/* Project Idea */}
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">Project Idea (Optional)</label>
                <input
                  type="text"
                  value={regForm.project}
                  onChange={(e) => setRegForm({ ...regForm, project: e.target.value })}
                  placeholder="e.g., AI Resume Matcher"
                  className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 transition-all"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowRegisterModal(null)} className="px-4 py-2.5 border border-slate-700 text-slate-400 rounded-xl text-sm font-medium hover:bg-slate-800 transition">
                Cancel
              </button>
              <button
                onClick={() => handleRegister(showRegisterModal)}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-600/20"
              >
                Confirm Registration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentHackathons;
