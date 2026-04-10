import React, { useState } from 'react';
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom';
import { Building2, Briefcase, Trophy, UserPlus, Crosshair, FileText, LogOut, User, Hash, X, Home } from 'lucide-react';

const CompanyLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const [showProfile, setShowProfile] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('hackai_token');
    localStorage.removeItem('hackai_user');
    navigate('/');
  };

  const navItems = [
    { path: '/company', label: 'AI Matchmaker', icon: UserPlus, exact: true },
    { path: '/company/skills-reqs', label: 'Skills vs Requirements', icon: Crosshair },
    { path: '/company/active-listings', label: 'Active Listings', icon: Briefcase },
    { path: '/company/hackathons', label: 'Hackathons', icon: Trophy },
  ];

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  const ProfilePanel = () => (
    <div className={`fixed inset-0 z-50 flex justify-end transition-all duration-300 ${showProfile ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowProfile(false)} />
      <div className={`relative w-[400px] h-full bg-neutral-900 border-l border-neutral-800 shadow-2xl transform transition-transform duration-300 ${showProfile ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full overflow-y-auto p-8">
          <button onClick={() => setShowProfile(false)} className="absolute top-6 right-6 text-neutral-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
          <div className="flex flex-col items-center mb-8 pt-4">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-3xl font-black text-black shadow-lg shadow-emerald-500/30 mb-4">
              {user.companyName ? user.companyName.charAt(0).toUpperCase() : 'C'}
            </div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">{user.companyName || 'Company'}</h2>
            <span className="text-sm text-emerald-400 font-medium mt-1 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">Company Portal</span>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-4 p-4 bg-neutral-800/60 border border-neutral-700/50 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0"><Building2 className="w-5 h-5 text-emerald-400" /></div>
              <div><div className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Company Name</div><div className="text-sm font-semibold text-white mt-0.5">{user.companyName || '—'}</div></div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-neutral-800/60 border border-neutral-700/50 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-teal-500/10 flex items-center justify-center flex-shrink-0"><Hash className="w-5 h-5 text-teal-400" /></div>
              <div><div className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Company Unique ID</div><div className="text-sm font-semibold text-white mt-0.5">{user.companyUniqueId || '—'}</div></div>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full mt-8 py-3 flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl transition-all text-sm font-semibold">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 flex font-sans">
      <ProfilePanel />

      {/* Sidebar */}
      <aside className="w-64 bg-black border-r border-neutral-800 p-6 flex flex-col gap-8 relative z-10 flex-shrink-0">
        <Link to="/company" className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg">
            <Building2 className="w-6 h-6 text-black" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white mb-0 leading-none">{user.companyName || 'Company'}</h1>
            <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Recruiter Portal</span>
          </div>
        </Link>

        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${isActive(item)
                  ? 'bg-neutral-800/80 text-emerald-400'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          ))}
          <div className="my-2 border-t border-neutral-800"></div>
          <button
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium text-neutral-400 hover:text-white hover:bg-neutral-800/50 w-full text-left"
          >
            <User className="w-5 h-5" />
            <span>See Profile</span>
          </button>
        </nav>

        <div className="mt-auto px-4 py-3 bg-neutral-800 rounded-xl flex items-center justify-between border border-neutral-700">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Logged in as</span>
            <span className="text-sm font-medium text-slate-300">{user.companyName || 'Company'}</span>
            <span className="text-[10px] text-neutral-500">ID: {user.companyUniqueId || ''}</span>
          </div>
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-20 border-b border-neutral-800 px-8 flex items-center justify-between bg-neutral-900 z-10 flex-shrink-0">
          <h2 className="text-xl font-semibold text-white">Dynamic AI Recruitment System</h2>
          <div className="flex items-center gap-4">
            <Link to="/company/active-listings" className="flex items-center gap-2 px-5 py-2.5 bg-white text-black font-semibold rounded-lg hover:bg-neutral-200 transition-colors shadow-lg shadow-white/5 text-sm">
              <FileText className="w-4 h-4" /> Post New Requirement
            </Link>
            <Link to="/" className="flex items-center gap-2 px-4 py-2 border border-neutral-700 rounded-lg hover:bg-neutral-800 transition-colors ml-2 group">
              <Home className="w-4 h-4 text-neutral-400 group-hover:text-emerald-400 transition-colors" />
              <span className="text-sm font-medium text-neutral-300 group-hover:text-white transition-colors">Return to Home</span>
            </Link>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto z-10 bg-neutral-900">
          <Outlet context={{ user, setShowProfile }} />
        </div>
      </main>
    </div>
  );
};

export default CompanyLayout;
