import React, { useState, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Target, Users, BellRing, PhoneCall, User, AlertTriangle, Focus, TrendingUp, BarChart3, Mail, CheckCircle2 } from 'lucide-react';
import { getStudentsByCollege, getBatchFunnel, getRiskStudents, getPredictiveClustering } from '../data/studentDataStore';
import { sendNotification } from '../data/notificationStore';

const TpcDashboard = () => {
  const context = useOutletContext() || {};
  const user = context.user || JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const setShowProfile = context.setShowProfile || (() => {});
  const college = user.collegeName || '';

  const [funnel, setFunnel] = useState({ total: 0, applying: 0, interviewing: 0, offers: 0 });
  const [clustering, setClustering] = useState({ ready: 0, risky: 0, unprepared: 0 });
  const [riskStudents, setRiskStudents] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setFunnel(getBatchFunnel(college));
    setClustering(getPredictiveClustering(college));
    setRiskStudents(getRiskStudents(college).slice(0, 5));
  }, [college]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl shadow-2xl shadow-emerald-900/30 flex items-center gap-2 animate-pulse">
          <CheckCircle2 className="w-5 h-5" /> <span className="font-bold text-sm">{toast}</span>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 p-5 rounded-2xl border border-violet-500/20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-white">Welcome, {user.tpcName || 'Admin'}!</h2>
            <p className="text-slate-400 text-sm mt-0.5">TPC ID: {user.tpcId} &bull; {user.collegeName}</p>
          </div>
          <button onClick={() => setShowProfile(true)} className="px-4 py-2 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/30 text-violet-300 rounded-xl transition-all text-sm font-medium flex items-center gap-2">
            <User className="w-4 h-4" /> View Profile
          </button>
        </div>
      </div>

      {/* Top Row */}
      <div className="grid grid-cols-12 gap-6">
        {/* Placement Funnel — LIVE */}
        <div className="col-span-8 bg-white/5 p-6 rounded-2xl border border-white/10 flex flex-col gap-4 backdrop-blur-sm">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-violet-400" /> Real-time Batch Funnel
            <span className="ml-auto text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> LIVE
            </span>
          </h3>
          <div className="flex justify-between items-center bg-white/5 p-6 rounded-xl border border-white/5 mt-2">
            {[
              { value: funnel.total, label: 'Eligible', color: 'text-white' },
              { value: funnel.applying, label: 'Applying', color: 'text-blue-400' },
              { value: funnel.interviewing, label: 'Interviewing', color: 'text-violet-400' },
              { value: funnel.offers, label: 'Offers Extended', color: 'text-emerald-400' },
            ].map((item, i) => (
              <React.Fragment key={i}>
                {i > 0 && <div className="h-0.5 w-12 bg-white/10 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-violet-500/50"></div></div>}
                <div className="text-center">
                  <div className={`text-3xl font-black ${item.color}`}>{item.value}</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase mt-1">{item.label}</div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Predictive Clustering — LIVE */}
        <div className="col-span-4 bg-white/5 p-6 rounded-2xl border border-white/10 flex flex-col gap-2 backdrop-blur-sm">
          <h3 className="text-lg font-bold text-white">Predictive Clustering</h3>
          <p className="text-sm text-slate-500 mb-2">AI likelihood of placement breakdown.</p>
          <div className="flex flex-col gap-3 mt-auto">
            <Link to="/tpc-admin/students" className="flex justify-between items-center p-3 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20 hover:bg-emerald-500/15 transition">
              <span className="font-bold text-sm">Ready / High Prob.</span>
              <span className="font-black text-lg">{clustering.ready}</span>
            </Link>
            <Link to="/tpc-admin/risk-alerts" className="flex justify-between items-center p-3 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20 hover:bg-amber-500/15 transition">
              <span className="font-bold text-sm">Action Needed / Risky</span>
              <span className="font-black text-lg">{clustering.risky}</span>
            </Link>
            <Link to="/tpc-admin/risk-alerts" className="flex justify-between items-center p-3 bg-rose-500/10 text-rose-400 rounded-lg border border-rose-500/20 hover:bg-rose-500/15 transition">
              <span className="font-bold text-sm">Unprepared / Silent</span>
              <span className="font-black text-lg">{clustering.unprepared}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: funnel.total, color: 'violet' },
          { label: 'Avg ATS Score', value: (() => { const s = getStudentsByCollege(college); const avg = s.reduce((a, st) => a + (st.crewResult?.resumeAnalysis?.atsScore || 0), 0) / (s.length || 1); return Math.round(avg) + '%'; })(), color: 'blue' },
          { label: 'At-Risk Count', value: riskStudents.length, color: 'rose' },
          { label: 'Placement Rate', value: funnel.total > 0 ? Math.round((funnel.offers / funnel.total) * 100) + '%' : '0%', color: 'emerald' },
        ].map((stat, i) => (
          <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center gap-3 backdrop-blur-sm">
            <div className={`w-10 h-10 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
              <span className={`text-lg font-black text-${stat.color}-400`}>{stat.value}</span>
            </div>
            <div className="text-xs text-slate-400 font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* At-Risk Table — LIVE */}
      <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden backdrop-blur-sm">
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-rose-500/5">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2 text-rose-400">
              <BellRing className="w-6 h-6 text-rose-500 animate-bounce" /> Sentinel AI Early Warning System
            </h3>
            <p className="text-sm text-slate-500">Real-time risk detection from student CrewAI analysis — {riskStudents.length} students flagged.</p>
          </div>
          <Link to="/tpc-admin/risk-alerts" className="px-5 py-2.5 bg-rose-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-rose-600/20 hover:bg-rose-700 transition">
            View All Alerts →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.03] text-slate-500 text-xs border-b border-white/5 font-bold uppercase tracking-wider">
                <th className="py-4 px-6">Student</th>
                <th className="py-4 px-6">Segment</th>
                <th className="py-4 px-6">Issue</th>
                <th className="py-4 px-6">AI Intervention</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {riskStudents.length === 0 && (
                <tr><td colSpan={5} className="py-8 px-6 text-center text-slate-500">No at-risk students detected. Great job!</td></tr>
              )}
              {riskStudents.slice(0, 4).map((s, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="py-4 px-6">
                    <div className="font-bold text-white">{s.name}</div>
                    <div className="text-xs text-slate-500">ATS: {s.matchProb}% &bull; {s.collegeName}</div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                      s.segment === 'Low Engagement' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                      'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>{s.segment}</span>
                  </td>
                  <td className="py-4 px-6"><div className="font-medium text-slate-300">{s.issue}</div></td>
                  <td className="py-4 px-6"><div className="font-semibold text-violet-400">{s.intervention}</div></td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => {
                        sendNotification({
                          targetPhone: s.phone,
                          targetName: s.name,
                          type: 'email',
                          title: '📧 Email from TPC',
                          message: `Hi ${s.name}, your TPC has reviewed your profile. Issue: ${s.issue}. Recommended: ${s.intervention}. Please act now.`,
                          severity: 'warning',
                          senderName: user.tpcName || 'TPC Admin',
                          collegeName: college,
                        });
                        showToast(`Email sent to ${s.name}`);
                      }} className="inline-flex items-center gap-1 px-3 py-1.5 bg-white/5 border border-white/10 text-slate-300 font-medium rounded-lg hover:bg-white/10 transition text-xs">
                        <Mail className="w-3.5 h-3.5" /> Email
                      </button>
                      <button onClick={() => {
                        sendNotification({
                          targetPhone: s.phone,
                          targetName: s.name,
                          type: 'nudge',
                          title: '🔔 Urgent Nudge from TPC',
                          message: `${s.name}, your placement cell requires immediate action! ${s.intervention}. ATS: ${s.matchProb}%.`,
                          severity: 'critical',
                          senderName: user.tpcName || 'TPC Admin',
                          collegeName: college,
                        });
                        showToast(`Nudge sent to ${s.name}`);
                      }} className="inline-flex items-center gap-1 px-3 py-1.5 bg-violet-500/10 border border-violet-500/20 text-violet-300 font-bold rounded-lg hover:bg-violet-500/20 transition text-xs">
                        <PhoneCall className="w-3.5 h-3.5" /> Nudge
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TpcDashboard;
