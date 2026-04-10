import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom';
import { Briefcase, LayoutDashboard, BrainCircuit, Search, Bell, Video, FileCheck, Target, User, LogOut, Phone, Building, BookOpen, Calendar, X, Trophy, Home } from 'lucide-react';
import { getUnreadCount } from '../data/notificationStore';

const StudentLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const crewResult = JSON.parse(localStorage.getItem('hackai_crew_result') || 'null');
  const resumeAnalysis = crewResult?.resumeAnalysis || null;
  const [showProfile, setShowProfile] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const loadCount = () => setUnreadCount(getUnreadCount(user.phone));
    loadCount();
    const interval = setInterval(loadCount, 3000);
    return () => clearInterval(interval);
  }, [user.phone]);
  
  const atsScore = resumeAnalysis ? resumeAnalysis.atsScore : null;

  const handleLogout = () => {
    localStorage.removeItem('hackai_token');
    localStorage.removeItem('hackai_user');
    navigate('/');
  };

  const navItems = [
    { path: '/student', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { path: '/student/career-roadmap', label: 'AI Career Roadmap', icon: Target },
    { path: '/student/mock-interviews', label: 'Mock Interviews', icon: Video },
    { path: '/student/job-tracker', label: 'Job Tracker & Matches', icon: Briefcase },
    { path: '/student/skill-gap', label: 'Skill Gap & Resume', icon: FileCheck },
    { path: '/student/hackathons', label: 'Hackathons', icon: Trophy },
  ];

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  // Profile slide-out panel
  const ProfilePanel = () => (
    <div className={`fixed inset-0 z-50 flex justify-end transition-all duration-300 ${showProfile ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowProfile(false)} />
      <div className={`relative w-[420px] h-full bg-slate-900 border-l border-slate-800 shadow-2xl shadow-black/40 transform transition-transform duration-300 ${showProfile ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full overflow-y-auto p-8">
          <button onClick={() => setShowProfile(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
          <div className="flex flex-col items-center mb-8 pt-4">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-3xl font-black text-white shadow-lg shadow-blue-500/30 mb-4">
              {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
            </div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">{user.name || 'Student'}</h2>
            <span className="text-sm text-blue-400 font-medium mt-1 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">Student</span>
          </div>
          <div className="space-y-3">
            {[
              { icon: User, label: 'Full Name', value: user.name, color: 'blue' },
              { icon: Phone, label: 'Phone Number', value: user.phone, color: 'emerald' },
              { icon: Building, label: 'College', value: user.collegeName, color: 'indigo' },
              { icon: BookOpen, label: 'Course', value: user.course, color: 'purple' },
              { icon: Calendar, label: 'Year', value: user.year, color: 'amber' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-slate-800/60 border border-slate-700/50 rounded-xl">
                <div className={`w-10 h-10 rounded-lg bg-${item.color}-500/10 flex items-center justify-center flex-shrink-0`}>
                  <item.icon className={`w-5 h-5 text-${item.color}-400`} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">{item.label}</div>
                  <div className="text-sm font-semibold text-white mt-0.5">{item.value || '—'}</div>
                </div>
              </div>
            ))}
          </div>
          <button onClick={handleLogout} className="w-full mt-8 py-3 flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl transition-all text-sm font-semibold">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex">
      <ProfilePanel />

      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 p-6 flex flex-col gap-8 glass-panel relative z-10 font-sans flex-shrink-0">
        <Link to="/student" className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
            <BrainCircuit className="w-6 h-6 text-blue-400" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">HackAI Student</h1>
        </Link>

        <nav className="flex flex-col gap-2 flex-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm font-medium ${
                isActive(item)
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          ))}
          <div className="my-2 border-t border-slate-800"></div>
          <button
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 w-full text-left"
          >
            <User className="w-5 h-5" />
            <span>See Profile</span>
          </button>
        </nav>

        <div className="p-4 rounded-xl border border-slate-700 bg-slate-800/30 mt-auto">
          <div className="text-sm text-slate-400 mb-2">Predicted Selection Probability</div>
          <div className="flex items-end gap-2 mb-2">
            <span className="text-2xl font-bold pl-1 text-emerald-400">{atsScore !== null ? `${atsScore}%` : '—'}</span>
            <span className="text-xs text-emerald-500 pb-1">{resumeAnalysis ? 'Based on ATS Score' : 'Upload resume to boost!'}</span>
          </div>
          <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" style={{ width: `${atsScore || 0}%` }}></div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none transform -translate-y-1/2"></div>

        <header className="h-20 border-b border-slate-800/50 px-8 flex items-center justify-between z-10 glass-panel flex-shrink-0">
          <div className="relative w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" />
            <input type="text" placeholder="Search for jobs, skills, or peers..." className="w-full bg-slate-900 border border-slate-700/50 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all text-white" />
          </div>
          <div className="flex items-center gap-6">
            <Link to="/student" className="relative text-slate-400 hover:text-white transition">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
            <div className="flex items-center gap-3 pl-6 border-l border-slate-800">
              <Link to="/" className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-xl hover:bg-slate-800 transition-colors group">
                <Home className="w-4 h-4 text-slate-400 group-hover:text-blue-400 transition-colors" />
                <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">Return to Home</span>
              </Link>
            </div>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto z-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default StudentLayout;
