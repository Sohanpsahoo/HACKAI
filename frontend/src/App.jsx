import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Briefcase, GraduationCap, Building2, Terminal, LogOut, User } from 'lucide-react';

import StudentLayout from './components/StudentLayout';
import StudentDashboard from './pages/StudentDashboard';
import StudentCareerRoadmap from './pages/StudentCareerRoadmap';
import StudentMockInterviews from './pages/StudentMockInterviews';
import StudentJobTracker from './pages/StudentJobTracker';
import StudentSkillGap from './pages/StudentSkillGap';
import StudentHackathons from './pages/StudentHackathons';
import TpcLayout from './components/TpcLayout';
import TpcDashboard from './pages/TpcDashboard';
import TpcMacroSkills from './pages/TpcMacroSkills';
import TpcRiskAlerts from './pages/TpcRiskAlerts';
import TpcCompanyReqs from './pages/TpcCompanyReqs';
import TpcStudentList from './pages/TpcStudentList';
import CompanyLayout from './components/CompanyLayout';
import CompanyDashboard from './pages/CompanyDashboard';
import CompanySkillsReqs from './pages/CompanySkillsReqs';
import CompanyActiveListings from './pages/CompanyActiveListings';
import CompanyHackathons from './pages/CompanyHackathons';
import StudentSignUp from './pages/StudentSignUp';
import StudentSignIn from './pages/StudentSignIn';
import TpcSignUp from './pages/TpcSignUp';
import TpcSignIn from './pages/TpcSignIn';
import CompanySignUp from './pages/CompanySignUp';
import CompanySignIn from './pages/CompanySignIn';
import ProtectedRoute from './components/ProtectedRoute';

function HomeHub() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('hackai_user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('hackai_token');
    localStorage.removeItem('hackai_user');
    navigate('/');
  };

  const portalCards = [
    {
      role: 'student',
      path: '/student',
      authPath: '/student/signin',
      icon: GraduationCap,
      title: 'Student Portal',
      desc: 'AI Career Coach, mock interviews, smart job tracker, and personalized skill roadmaps.',
      gradient: 'from-blue-500 to-cyan-500',
      glow: 'rgba(59, 130, 246, 0.15)',
      borderHover: 'hover:border-blue-500/50',
      textAccent: 'text-blue-400',
      bgAccent: 'bg-blue-500/10',
      stat: '12K+ Students',
    },
    {
      role: 'tpc',
      path: '/tpc-admin',
      authPath: '/tpc-admin/signin',
      icon: Terminal,
      title: 'TPC Admin',
      desc: 'Batch analytics, at-risk detection, AI-driven interventions, and real-time placement funnels.',
      gradient: 'from-indigo-500 to-violet-500',
      glow: 'rgba(99, 102, 241, 0.15)',
      borderHover: 'hover:border-indigo-500/50',
      textAccent: 'text-indigo-400',
      bgAccent: 'bg-indigo-500/10',
      stat: '200+ Colleges',
    },
    {
      role: 'company',
      path: '/company',
      authPath: '/company/signin',
      icon: Building2,
      title: 'Company Portal',
      desc: 'AI matchmaking leaderboards, hackathon hosting, and skill-based candidate discovery.',
      gradient: 'from-emerald-500 to-teal-500',
      glow: 'rgba(16, 185, 129, 0.15)',
      borderHover: 'hover:border-emerald-500/50',
      textAccent: 'text-emerald-400',
      bgAccent: 'bg-emerald-500/10',
      stat: '500+ Companies',
    },
  ];

  return (
    <div className="min-h-screen bg-[#030712] flex flex-col text-slate-50 relative overflow-hidden">
      {/* Inline keyframe animations */}
      <style>{`
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-20px); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes gradientShift { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
        @keyframes pulse-slow { 0%, 100% { opacity: 0.4; } 50% { opacity: 0.8; } }
        @keyframes slideInLeft { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delay { animation: float 6s ease-in-out 2s infinite; }
        .animate-float-delay2 { animation: float 6s ease-in-out 4s infinite; }
        .animate-fadeInUp { animation: fadeInUp 0.8s ease-out forwards; }
        .animate-fadeIn { animation: fadeIn 1s ease-out forwards; }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }
        .animate-gradient { background-size: 200% 200%; animation: gradientShift 4s ease-in-out infinite; }
        .card-delay-1 { animation: fadeInUp 0.7s ease-out 0.2s forwards; opacity: 0; }
        .card-delay-2 { animation: fadeInUp 0.7s ease-out 0.4s forwards; opacity: 0; }
        .card-delay-3 { animation: fadeInUp 0.7s ease-out 0.6s forwards; opacity: 0; }
      `}</style>

      {/* Animated background orbs */}
      <div className="absolute top-[-200px] left-[-100px] w-[600px] h-[600px] bg-blue-600/[0.07] blur-[150px] rounded-full pointer-events-none animate-float"></div>
      <div className="absolute bottom-[-200px] right-[-100px] w-[500px] h-[500px] bg-violet-600/[0.07] blur-[130px] rounded-full pointer-events-none animate-float-delay"></div>
      <div className="absolute top-[40%] left-[60%] w-[400px] h-[400px] bg-emerald-600/[0.05] blur-[120px] rounded-full pointer-events-none animate-float-delay2"></div>
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(148, 163, 184, 0.03) 1px, transparent 0)',
        backgroundSize: '40px 40px'
      }}></div>

      {/* Top Navbar */}
      <nav className="relative z-30 px-8 py-5 flex items-center justify-between animate-fadeIn" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-white">Placement<span className="text-blue-400">OS</span></span>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-2.5 px-4 py-2 bg-white/[0.04] backdrop-blur-xl border border-white/[0.08] rounded-xl">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-xs font-bold text-white">
                  {(user.name || user.tpcName || user.companyName || 'U').charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-slate-200 font-medium">{user.name || user.tpcName || user.companyName || user.phone}</span>
                <span className="text-xs text-slate-500 capitalize bg-slate-800 px-2 py-0.5 rounded-md">{user.role}</span>
              </div>
              <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-red-500/8 hover:bg-red-500/15 border border-red-500/20 text-red-400 rounded-xl transition-all text-sm font-medium">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </>
          ) : null}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
        {/* Badge */}
        <div className="animate-fadeInUp mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/[0.04] backdrop-blur-xl border border-white/[0.08] rounded-full text-sm">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
            <span className="text-slate-300 font-medium">AI-Powered Placement Intelligence</span>
            <span className="text-slate-500">•</span>
            <span className="text-blue-400 font-semibold">Live</span>
          </div>
        </div>

        {/* Main Heading */}
        <div className="text-center mb-6 animate-fadeInUp" style={{ animationDelay: '0.15s' }}>
          <h1 className="text-6xl md:text-7xl font-black tracking-tight leading-[1.1] mb-5">
            <span className="text-white">Placement</span>
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent animate-gradient">OS</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed">
            One Stop Platform for all <br className="hidden md:block" />
            <span className="text-slate-200 font-semibold">Placement Processes</span>
          </p>
        </div>

        {/* Sub-description */}
        <p className="text-center text-slate-500 text-sm max-w-lg mx-auto mb-10 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
          Connecting students, training & placement cells, and companies through intelligent AI agents. From skill building to final offers — all in one seamless workflow.
        </p>

        {/* Portal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full">
          {portalCards.map((card, idx) => {
            const Icon = card.icon;
            const delay = ['card-delay-1', 'card-delay-2', 'card-delay-3'][idx];
            return (
              <Link
                key={card.role}
                to={user?.role === card.role ? card.path : card.authPath}
                className={`group ${delay}`}
              >
                <div className={`relative bg-white/[0.02] backdrop-blur-xl border border-white/[0.06] p-8 rounded-2xl transition-all duration-500 hover:-translate-y-3 ${card.borderHover} h-full flex flex-col overflow-hidden`}
                  style={{ boxShadow: `0 0 0px ${card.glow}` }}
                  onMouseEnter={(e) => e.currentTarget.style.boxShadow = `0 0 40px ${card.glow}`}
                  onMouseLeave={(e) => e.currentTarget.style.boxShadow = `0 0 0px ${card.glow}`}
                >
                  {/* Top gradient line */}
                  <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${card.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                  
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-12 h-12 rounded-xl ${card.bgAccent} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className={`w-6 h-6 ${card.textAccent}`} />
                    </div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{card.stat}</span>
                  </div>
                  
                  <h2 className="text-2xl font-bold mb-3 text-white group-hover:text-slate-50 transition-colors">{card.title}</h2>
                  <p className="text-[15px] text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors flex-1">
                    {card.desc}
                  </p>
                  
                  <div className={`mt-5 pt-5 border-t border-white/[0.05] flex items-center justify-between`}>
                    <span className={`${card.textAccent} font-semibold text-base group-hover:translate-x-1 transition-transform duration-300 inline-flex items-center gap-2`}>
                      Enter Portal
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
                    </span>
                    <div className={`w-8 h-8 rounded-lg ${card.bgAccent} flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0`}>
                      <svg className={`w-4 h-4 ${card.textAccent}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" /></svg>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bottom tagline */}
        <div className="mt-12 mb-8 text-center animate-fadeIn" style={{ animationDelay: '1s' }}>
          <p className="text-xs text-slate-600 font-medium tracking-wider">
            POWERED BY CREWAI MULTI-AGENT INTELLIGENCE
          </p>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeHub />} />

      {/* Student auth */}
      <Route path="/student/signup" element={<StudentSignUp />} />
      <Route path="/student/signin" element={<StudentSignIn />} />

      {/* Protected student portal with nested routes */}
      <Route
        path="/student"
        element={
          <ProtectedRoute requiredRole="student">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="career-roadmap" element={<StudentCareerRoadmap />} />
        <Route path="mock-interviews" element={<StudentMockInterviews />} />
        <Route path="job-tracker" element={<StudentJobTracker />} />
        <Route path="skill-gap" element={<StudentSkillGap />} />
        <Route path="hackathons" element={<StudentHackathons />} />
      </Route>

      {/* TPC auth */}
      <Route path="/tpc-admin/signup" element={<TpcSignUp />} />
      <Route path="/tpc-admin/signin" element={<TpcSignIn />} />

      {/* Protected TPC portal with nested routes */}
      <Route
        path="/tpc-admin"
        element={
          <ProtectedRoute requiredRole="tpc">
            <TpcLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<TpcDashboard />} />
        <Route path="macro-skills" element={<TpcMacroSkills />} />
        <Route path="risk-alerts" element={<TpcRiskAlerts />} />
        <Route path="company-reqs" element={<TpcCompanyReqs />} />
        <Route path="students" element={<TpcStudentList />} />
      </Route>

      {/* Company auth */}
      <Route path="/company/signup" element={<CompanySignUp />} />
      <Route path="/company/signin" element={<CompanySignIn />} />

      {/* Protected Company portal with nested routes */}
      <Route
        path="/company"
        element={
          <ProtectedRoute requiredRole="company">
            <CompanyLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CompanyDashboard />} />
        <Route path="skills-reqs" element={<CompanySkillsReqs />} />
        <Route path="active-listings" element={<CompanyActiveListings />} />
        <Route path="hackathons" element={<CompanyHackathons />} />
      </Route>
    </Routes>
  );
}

export default App;
