import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MessageSquare, Target, Video, FileCheck, CheckCircle2, Circle, User, Search, Upload, ArrowRight, TrendingUp, Sparkles, AlertTriangle, BellRing, X, Mail, PhoneCall } from 'lucide-react';
import { getStudentNotifications, markNotificationRead, markAllRead, getUnreadCount } from '../data/notificationStore';

const StudentDashboard = () => {
  const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const crewResult = JSON.parse(localStorage.getItem('hackai_crew_result') || 'null');
  const resumeAnalysis = crewResult?.resumeAnalysis || null;
  const jobMatches = crewResult?.jobMatches || [];
  const coachTips = crewResult?.coachTips || [];
  const roadmapPhases = crewResult?.careerRoadmap?.phases || [];

  // Notifications state
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  useEffect(() => {
    const loadNotifs = () => {
      setNotifications(getStudentNotifications(user.phone));
      setUnreadCount(getUnreadCount(user.phone));
    };
    loadNotifs();
    // Poll every 3 seconds for new notifications
    const interval = setInterval(loadNotifs, 3000);
    return () => clearInterval(interval);
  }, [user.phone]);

  const handleMarkAllRead = () => {
    markAllRead(user.phone);
    setNotifications(getStudentNotifications(user.phone));
    setUnreadCount(0);
  };

  const handleDismiss = (id) => {
    markNotificationRead(id);
    setNotifications(getStudentNotifications(user.phone));
    setUnreadCount(getUnreadCount(user.phone));
  };

  // Get top 2 job matches by score
  const topJobs = [...jobMatches].sort((a, b) => (b.match || 0) - (a.match || 0)).slice(0, 2);

  // Get first in-progress phase tasks
  const activeTasks = [];
  for (const phase of roadmapPhases) {
    if (phase.status === 'in-progress' || phase.status === 'upcoming') {
      for (const item of (phase.items || [])) {
        if (!item.done) activeTasks.push({ ...item, phase: phase.title });
        if (activeTasks.length >= 2) break;
      }
    }
    if (activeTasks.length >= 2) break;
  }
  let completedTask = null;
  for (const phase of roadmapPhases) {
    for (const item of (phase.items || [])) {
      if (item.done) { completedTask = { ...item, phase: phase.title }; break; }
    }
    if (completedTask) break;
  }

  const severityStyles = {
    critical: { bg: 'bg-rose-500/10', border: 'border-rose-500/20', text: 'text-rose-400', icon: '🔴' },
    warning: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', icon: '🟡' },
    info: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', icon: '🔵' },
  };

  const typeIcons = {
    nudge: <PhoneCall className="w-4 h-4 text-rose-400" />,
    email: <Mail className="w-4 h-4 text-blue-400" />,
    bulk_nudge: <BellRing className="w-4 h-4 text-amber-400" />,
    alert: <AlertTriangle className="w-4 h-4 text-amber-400" />,
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">

      {/* Notification Panel Overlay */}
      {showNotifPanel && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowNotifPanel(false)} />
          <div className="relative w-[420px] h-full bg-slate-900 border-l border-slate-700 shadow-2xl overflow-y-auto">
            <div className="sticky top-0 bg-slate-900 border-b border-slate-800 p-5 flex items-center justify-between z-10">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <BellRing className="w-5 h-5 text-blue-400" /> TPC Notifications
              </h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllRead} className="text-xs text-blue-400 hover:text-blue-300 font-medium">
                    Mark all read
                  </button>
                )}
                <button onClick={() => setShowNotifPanel(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="text-center py-12">
                  <BellRing className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-500">No notifications yet.</p>
                  <p className="text-xs text-slate-600 mt-1">When your TPC sends alerts, they'll appear here.</p>
                </div>
              ) : (
                notifications.map((notif) => {
                  const style = severityStyles[notif.severity] || severityStyles.info;
                  return (
                    <div key={notif.id} className={`p-4 rounded-xl border ${notif.read ? 'bg-slate-800/30 border-slate-800' : `${style.bg} ${style.border}`} transition-all`}>
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">
                          {typeIcons[notif.type] || typeIcons.alert}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`font-bold text-sm ${notif.read ? 'text-slate-400' : 'text-white'}`}>{notif.title}</span>
                            {!notif.read && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></span>}
                          </div>
                          <p className={`text-sm ${notif.read ? 'text-slate-500' : 'text-slate-300'}`}>{notif.message}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-[10px] text-slate-500">From: {notif.senderName}</span>
                            <span className="text-[10px] text-slate-600">{new Date(notif.timestamp).toLocaleString()}</span>
                          </div>
                        </div>
                        {!notif.read && (
                          <button onClick={() => handleDismiss(notif.id)} className="text-slate-500 hover:text-white flex-shrink-0">
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Welcome Banner — with notification bell */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-600/5 to-cyan-600/5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-white mb-1">Welcome back, {user.name?.split(' ')[0] || 'Student'}! 👋</h2>
            <p className="text-slate-400 text-sm">{user.collegeName} • {user.course} • {user.year}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowNotifPanel(true)} className="relative p-2.5 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 rounded-xl transition-all group">
              <BellRing className="w-5 h-5 text-slate-400 group-hover:text-blue-400 transition-colors" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <Link
              to="/student/career-roadmap"
              className="px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 rounded-xl transition-all text-sm font-medium flex items-center gap-2"
            >
              <Target className="w-4 h-4" />
              View Roadmap
            </Link>
          </div>
        </div>
      </div>

      {/* TPC Alerts Banner — shows if there are unread notifications */}
      {unreadCount > 0 && (
        <div className="glass-panel p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 cursor-pointer hover:bg-amber-500/8 transition-colors" onClick={() => setShowNotifPanel(true)}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 rounded-xl border border-amber-500/20">
              <AlertTriangle className="w-5 h-5 text-amber-400 animate-pulse" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-bold text-amber-300">You have {unreadCount} new notification{unreadCount > 1 ? 's' : ''} from your TPC</div>
              <div className="text-xs text-slate-500">Click to view placement alerts and action items</div>
            </div>
            <div className="text-xs text-amber-400 font-bold px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg">View →</div>
          </div>
        </div>
      )}

      {/* Placement Journey Tracker */}
      <div className="glass-panel p-5 rounded-2xl border border-indigo-500/20">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-indigo-400" /> Your Placement Journey
        </h3>
        <div className="flex items-center gap-2">
          {[
            { label: 'Skills', stage: 'skills', count: resumeAnalysis?.skills?.length || 0, sub: 'skills analyzed' },
            { label: 'Applications', stage: 'applications', count: jobMatches.length, sub: 'matched jobs' },
            { label: 'Interviews', stage: 'interviews', count: jobMatches.filter(j => j.status === 'interview').length, sub: 'in progress' },
            { label: 'Offers', stage: 'offers', count: jobMatches.filter(j => j.status === 'offered' || j.status === 'offer').length, sub: 'received' },
          ].map((step, i) => {
            const isActive = step.count > 0 || (i === 0 && resumeAnalysis);
            return (
              <React.Fragment key={i}>
                {i > 0 && <div className={`h-0.5 w-8 ${isActive ? 'bg-indigo-500' : 'bg-slate-700'}`}></div>}
                <div className={`flex-1 p-3 rounded-xl text-center border transition-all ${
                  isActive ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-800/30 border-slate-700'
                }`}>
                  <div className={`text-xl font-black ${isActive ? 'text-indigo-400' : 'text-slate-600'}`}>{step.count}</div>
                  <div className={`text-xs font-bold ${isActive ? 'text-white' : 'text-slate-500'}`}>{step.label}</div>
                  <div className="text-[10px] text-slate-500">{step.sub}</div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Top row: AI Recommendations & Resume Status */}
      <div className="grid grid-cols-3 gap-6">
        
        {/* AI-Recommended Companies */}
        <div className="col-span-2 glass-panel p-6 rounded-2xl border border-blue-500/20">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><Briefcase className="w-5 h-5 text-blue-400" /> AI-Recommended Companies</h2>
          {topJobs.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              {topJobs.map((job, i) => (
                <div key={i} className="p-4 rounded-xl bg-slate-800/40 border border-slate-700 flex flex-col">
                  <div className="font-bold text-lg text-white mb-1">{job.company}</div>
                  <div className="text-sm text-slate-400 mb-1">{job.role}</div>
                  {job.source && <div className="text-xs text-indigo-400 mb-3">via {job.source}</div>}
                  <div className="mt-auto">
                    <div className="flex justify-between text-xs mb-1"><span>Match Score</span><span className="text-emerald-400">{job.match}%</span></div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${job.match}%` }}></div></div>
                  </div>
                </div>
              ))}
              <Link to="/student/job-tracker" className="p-4 rounded-xl bg-indigo-900/20 border border-indigo-500/30 flex flex-col items-center justify-center text-center hover:bg-indigo-900/30 cursor-pointer transition">
                <Search className="w-6 h-6 text-indigo-400 mb-2" />
                <span className="text-sm font-medium text-indigo-300">View All {jobMatches.length} Matches</span>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center border border-dashed border-slate-700/50 rounded-xl">
              <Search className="w-8 h-8 text-slate-600 mb-3" />
              <p className="text-sm text-slate-500">Upload your resume to get AI job recommendations</p>
              <Link to="/student/skill-gap" className="mt-3 text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1">
                Go to Resume Upload <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>

        {/* Resume & Skill Gap Card */}
        <Link to="/student/skill-gap" className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col hover:border-purple-500/30 transition-colors group">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><FileCheck className="w-5 h-5 text-purple-400" /> Resume & Skill Gap</h2>

          {!resumeAnalysis ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
              <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center border border-purple-500/20 mb-3">
                <FileCheck className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-white font-medium mb-1">No AI Insights</h3>
              <p className="text-xs text-slate-400 mb-3">Upload your resume to unlock your ATS score and skill gaps.</p>
              <div className="text-xs bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-bold transition-colors">Start Analysis</div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-4">
              {(() => {
                const weakSkills = (resumeAnalysis.skills || []).filter(s => s.status === 'weak' || s.status === 'moderate');
                const targetedSkill = weakSkills.length > 0 ? weakSkills[0].name : "No critical gaps!";

                return (
                  <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                    <div className="text-xs text-purple-300 uppercase tracking-wider font-bold mb-1">Critical Gap Detected</div>
                    <div className="text-sm font-medium text-white mb-2">{targetedSkill}</div>
                    {weakSkills.length > 0 && <span className="text-xs bg-purple-600 text-white px-3 py-1.5 rounded">Add to Roadmap</span>}
                    {weakSkills.length === 0 && <span className="text-xs bg-emerald-600/20 text-emerald-400 px-3 py-1.5 rounded">You're doing great!</span>}
                  </div>
                );
              })()}

              <div className="mt-auto p-4 rounded-xl border border-slate-700 bg-slate-800/30 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-emerald-400">ATS Score: {resumeAnalysis.atsScore}/100</div>
                  <div className="text-xs text-slate-400 mt-1">Parsed by CrewAI</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 font-bold text-emerald-400">
                  {resumeAnalysis.atsScore}
                </div>
              </div>
            </div>
          )}
        </Link>
      </div>

      {/* Middle Row: AI Coach Chat & Personalized Roadmap */}
      <div className="grid grid-cols-2 gap-6">

        {/* Agentic AI Career Coach */}
        <div className="glass-panel p-6 rounded-2xl border border-indigo-500/30 relative flex flex-col">
          <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-500/20 rounded-xl relative">
                <div className="absolute top-0 right-0 w-2 h-2 bg-emerald-400 rounded-full border-2 border-slate-900 -mt-1 -mr-1"></div>
                <Sparkles className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Personalized AI Coach</h2>
                <p className="text-xs text-slate-400">Powered by CrewAI Personal Coach Agent</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
            {coachTips.length > 0 ? (
              coachTips.map((tip, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-8 h-8 shrink-0 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold ring-2 ring-indigo-500/20">AI</div>
                  <div className={`glass-panel p-3 rounded-xl rounded-tl-none flex-1 border ${
                    tip.priority === 'high' ? 'border-rose-500/20' : 'border-indigo-500/10'
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        tip.priority === 'high' ? 'bg-rose-500/10 text-rose-400' :
                        tip.priority === 'medium' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-slate-700 text-slate-400'
                      }`}>{tip.priority}</span>
                      <span className="text-[10px] text-indigo-400 font-medium">{tip.category}</span>
                    </div>
                    <p className="text-sm text-slate-200">{tip.tip}</p>
                    {tip.impact && <p className="text-xs text-slate-500 mt-1 italic">Impact: {tip.impact}</p>}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex gap-3">
                <div className="w-8 h-8 shrink-0 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold ring-2 ring-indigo-500/20">AI</div>
                <div className="glass-panel p-4 rounded-xl rounded-tl-none border-indigo-500/10">
                  <p className="text-sm text-slate-200">Upload your resume on the Skill Gap page to receive personalized coaching tips from the CrewAI Personal Coach Agent.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Personalized Roadmap Tasks */}
        <div className="glass-panel p-6 rounded-2xl border border-emerald-500/20 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2"><Target className="w-5 h-5 text-emerald-400" /> Personalized Roadmap</h2>
              <p className="text-xs text-slate-400 mt-1">Tasks auto-generated by your CrewAI Career Roadmap Agent</p>
            </div>
          </div>

          <div className="space-y-3">
            {activeTasks.length > 0 ? (
              <>
                {activeTasks.map((task, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-800/40 border border-slate-700 flex items-start gap-3">
                    <button className="mt-0.5"><Circle className="w-5 h-5 text-slate-500 hover:text-emerald-400 transition" /></button>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-white">{task.name}</div>
                      <div className="text-xs text-slate-400 mt-1">From: {task.phase}</div>
                    </div>
                    <span className="text-xs font-semibold px-2 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded">Priority</span>
                  </div>
                ))}
                {completedTask && (
                  <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700 flex items-start gap-3 opacity-60">
                    <button className="mt-0.5"><CheckCircle2 className="w-5 h-5 text-emerald-500" /></button>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-white line-through text-slate-400">{completedTask.name}</div>
                    </div>
                    <span className="text-xs font-semibold px-2 py-1 bg-slate-800 text-slate-400 rounded">Completed</span>
                  </div>
                )}
              </>
            ) : (
              <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700 text-center">
                <p className="text-sm text-slate-500">Upload your resume to generate your personalized roadmap tasks.</p>
              </div>
            )}
          </div>

          <Link to="/student/career-roadmap" className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2">
            <TrendingUp className="w-4 h-4" /> View Full Career Roadmap
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
