import React, { useState } from 'react';
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom';
import { Users, AlertTriangle, Activity, PieChart, Focus, Layers, LogOut, User, Building, Hash, X, BellRing, Target, Home } from 'lucide-react';

const TpcLayout = () => {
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
    { path: '/tpc-admin', label: 'AI Dashboard', icon: PieChart, exact: true },
    { path: '/tpc-admin/students', label: 'Student Directory', icon: Users },
    { path: '/tpc-admin/macro-skills', label: 'Macro View: Skills', icon: Focus },
    { path: '/tpc-admin/risk-alerts', label: 'Risk Detection Alerts', icon: AlertTriangle },
    { path: '/tpc-admin/company-reqs', label: 'Company Requirements', icon: Layers },
  ];

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  const ProfilePanel = () => (
    <div className={`fixed inset-0 z-50 flex justify-end transition-all duration-300 ${showProfile ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowProfile(false)} />
      <div className={`relative w-[400px] h-full bg-[#1a1a2e] border-l border-violet-500/20 shadow-2xl transform transition-transform duration-300 ${showProfile ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full overflow-y-auto p-8">
          <button onClick={() => setShowProfile(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
          <div className="flex flex-col items-center mb-8 pt-4">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-3xl font-black text-white shadow-lg shadow-violet-500/30 mb-4">
              {user.tpcName ? user.tpcName.charAt(0).toUpperCase() : 'T'}
            </div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">{user.tpcName || 'TPC Admin'}</h2>
            <span className="text-sm text-violet-300 font-medium mt-1 px-3 py-1 bg-violet-500/10 border border-violet-500/30 rounded-full">TPC Admin</span>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center flex-shrink-0"><Hash className="w-5 h-5 text-violet-400" /></div>
              <div><div className="text-xs text-slate-400 font-medium uppercase tracking-wider">TPC ID</div><div className="text-sm font-semibold text-white mt-0.5">{user.tpcId || '—'}</div></div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-fuchsia-500/10 flex items-center justify-center flex-shrink-0"><User className="w-5 h-5 text-fuchsia-400" /></div>
              <div><div className="text-xs text-slate-400 font-medium uppercase tracking-wider">TPC Name</div><div className="text-sm font-semibold text-white mt-0.5">{user.tpcName || '—'}</div></div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0"><Building className="w-5 h-5 text-blue-400" /></div>
              <div><div className="text-xs text-slate-400 font-medium uppercase tracking-wider">College</div><div className="text-sm font-semibold text-white mt-0.5">{user.collegeName || '—'}</div></div>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full mt-8 py-3 flex items-center justify-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 rounded-xl transition-all text-sm font-semibold">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0f0f1a] text-slate-100 flex font-sans">
      <ProfilePanel />

      {/* Sidebar — deep dark with violet accent */}
      <aside className="w-64 border-r border-violet-500/10 p-6 flex flex-col gap-8 bg-[#12122a] relative z-10 flex-shrink-0">
        <Link to="/tpc-admin" className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-lg shadow-lg shadow-violet-500/20">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white leading-tight">TPC Admin<br/><span className="text-sm font-medium text-violet-300/70 font-normal">Placement Portal</span></h1>
        </Link>

        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                isActive(item)
                  ? 'bg-violet-500/15 text-violet-300 font-semibold border border-violet-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-sm">{item.label}</span>
            </Link>
          ))}
          <div className="my-2 border-t border-white/5"></div>
          <button
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-slate-400 hover:text-white hover:bg-white/5 w-full text-left border border-transparent"
          >
            <User className="w-5 h-5" />
            <span className="text-sm">See Profile</span>
          </button>
        </nav>

        <div className="p-4 rounded-xl border border-violet-500/15 bg-violet-500/5 mt-auto">
          <div className="text-[10px] text-violet-400 font-bold uppercase tracking-wider mb-1">Logged in as</div>
          <div className="text-sm font-bold text-white">{user.tpcName || 'TPC Admin'}</div>
          <div className="text-xs text-slate-500 mt-0.5">{user.collegeName || ''}</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-[#0f0f1a]">
        <header className="h-16 border-b border-white/5 px-8 flex items-center justify-between bg-[#12122a]/80 backdrop-blur-sm z-10 flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold text-white">AI-Powered Placement Intelligence</h2>
            <p className="text-[11px] text-slate-500 font-medium">Tracking skills → applications → interviews → offers</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 font-semibold rounded-lg text-xs border border-emerald-500/20">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> Analytics Synced
            </div>
            <Link to="/" className="flex items-center gap-2 px-4 py-2 border border-white/10 rounded-lg hover:bg-white/5 transition-colors group">
              <Home className="w-4 h-4 text-slate-400 group-hover:text-violet-400 transition-colors" />
              <span className="text-sm font-medium text-slate-400 group-hover:text-white transition-colors">Return to Home</span>
            </Link>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto z-10">
          <Outlet context={{ user, setShowProfile }} />
        </div>
      </main>
    </div>
  );
};

export default TpcLayout;
