import React, { useState, useEffect } from 'react';
import { AlertTriangle, PhoneCall, Mail, BellRing, Search, ShieldAlert, TrendingDown, Clock, User, CheckCircle2, Send } from 'lucide-react';
import { getRiskStudents } from '../data/studentDataStore';
import { sendNotification, sendBulkNotifications } from '../data/notificationStore';

const severityConfig = {
  critical: { label: 'Critical', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20', dot: 'bg-rose-500' },
  high: { label: 'High', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20', dot: 'bg-amber-500' },
  medium: { label: 'Medium', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', dot: 'bg-blue-500' },
};

const segmentConfig = {
  'Skill-Gap': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'Low Engagement': 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  'High-Risk': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
};

const TpcRiskAlerts = () => {
  const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const college = user.collegeName || '';
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setAlerts(getRiskStudents(college));
  }, [college]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = alerts.filter(a => {
    if (filter !== 'all' && a.severity !== filter) return false;
    if (searchTerm && !a.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl shadow-2xl flex items-center gap-2 animate-pulse">
          <CheckCircle2 className="w-5 h-5" /> <span className="font-bold text-sm">{toast}</span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <div className="p-2 bg-rose-500/10 rounded-xl border border-rose-500/20">
              <ShieldAlert className="w-6 h-6 text-rose-400" />
            </div>
            Risk Detection & AI Alerts
          </h1>
          <p className="text-slate-500 text-sm mt-2 ml-14">AI-flagged students from CrewAI analysis who need immediate intervention.</p>
        </div>
        <button onClick={() => {
          sendBulkNotifications(alerts, {
            type: 'bulk_nudge',
            title: '⚠️ TPC Placement Alert',
            message: 'Hi {name}, your placement cell has flagged you for immediate action. Please review your resume, update your skills, and start applying to companies. Contact TPC for 1-on-1 coaching.',
            severity: 'warning',
            senderName: user.tpcName || 'TPC Admin',
            collegeName: college,
          });
          showToast(`Bulk nudges sent to ${alerts.length} at-risk students!`);
        }}
          className="px-5 py-2.5 bg-rose-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-rose-600/20 hover:bg-rose-700 transition flex items-center gap-2">
          <BellRing className="w-4 h-4" /> Trigger Bulk Nudges
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total At-Risk', value: alerts.length, color: 'rose' },
          { label: 'Critical', value: alerts.filter(a => a.severity === 'critical').length, color: 'rose' },
          { label: 'High', value: alerts.filter(a => a.severity === 'high').length, color: 'amber' },
          { label: 'Avg. ATS Score', value: alerts.length > 0 ? Math.round(alerts.reduce((s, a) => s + (a.matchProb || 0), 0) / alerts.length) + '%' : '0%', color: 'slate' },
        ].map((stat, i) => (
          <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center gap-3 backdrop-blur-sm">
            <div className={`w-10 h-10 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
              <span className={`text-lg font-black text-${stat.color}-400`}>{stat.value}</span>
            </div>
            <div className="text-xs text-slate-400 font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Search students..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/40" />
        </div>
        <div className="flex items-center gap-2">
          {['all', 'critical', 'high', 'medium'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all capitalize ${
                filter === f ? 'bg-violet-500/15 text-violet-300 border-violet-500/20' : 'text-slate-500 border-white/10 hover:border-white/20'
              }`}>{f === 'all' ? 'All' : f}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="bg-white/5 p-12 rounded-xl border border-white/10 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">No At-Risk Students!</h3>
          <p className="text-sm text-slate-500">All students are performing well. Keep monitoring.</p>
        </div>
      )}
      <div className="flex flex-col gap-3">
        {filtered.map((alert, idx) => (
          <div key={idx} className={`bg-white/5 p-5 rounded-xl border backdrop-blur-sm hover:bg-white/[0.07] transition ${
            alert.severity === 'critical' ? 'border-rose-500/20' : alert.severity === 'high' ? 'border-amber-500/20' : 'border-white/10'
          }`}>
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 border border-white/10">
                <User className="w-5 h-5 text-slate-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-white">{alert.name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${severityConfig[alert.severity]?.color || ''}`}>{severityConfig[alert.severity]?.label || alert.severity}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${segmentConfig[alert.segment] || 'bg-white/5 text-slate-400 border-white/10'}`}>{alert.segment}</span>
                  {alert.isReal && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-blue-500/10 text-blue-400 border-blue-500/20">Real Student</span>}
                </div>
                <div className="text-sm text-slate-300 font-medium">{alert.issue}</div>
                <div className="text-xs text-slate-500 mt-0.5">{alert.collegeName || ''} {alert.course ? `| ${alert.course}` : ''}</div>
                <div className="mt-3 p-3 bg-violet-500/5 border border-violet-500/15 rounded-lg">
                  <div className="text-xs text-violet-400 font-bold uppercase tracking-wider mb-0.5">AI Recommended Intervention</div>
                  <div className="text-sm font-semibold text-violet-300">{alert.intervention}</div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <div className="text-right">
                  <div className={`text-xl font-black ${alert.matchProb <= 25 ? 'text-rose-400' : alert.matchProb <= 40 ? 'text-amber-400' : 'text-blue-400'}`}>{alert.matchProb}%</div>
                  <div className="text-[10px] text-slate-500 uppercase font-bold">ATS Score</div>
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500"><Clock className="w-3 h-3" /> {alert.daysInactive}d inactive</div>
                <div className="flex items-center gap-2 mt-2">
                  <button onClick={() => {
                    sendNotification({
                      targetPhone: alert.phone,
                      targetName: alert.name,
                      type: 'email',
                      title: '📧 Email from TPC',
                      message: `Hi ${alert.name}, your TPC has reviewed your profile. Issue: ${alert.issue}. Recommended action: ${alert.intervention}. Please take action immediately.`,
                      severity: alert.severity === 'critical' ? 'critical' : 'warning',
                      senderName: user.tpcName || 'TPC Admin',
                      collegeName: college,
                    });
                    showToast(`Email notification sent to ${alert.name}`);
                  }} className="px-3 py-1.5 bg-white/5 border border-white/10 text-slate-300 rounded-lg text-xs font-medium hover:bg-white/10 transition flex items-center gap-1">
                    <Mail className="w-3 h-3" /> Email
                  </button>
                  <button onClick={() => {
                    sendNotification({
                      targetPhone: alert.phone,
                      targetName: alert.name,
                      type: 'nudge',
                      title: '🔔 Urgent Nudge from TPC',
                      message: `${alert.name}, your placement cell requires immediate action! ${alert.intervention}. Your current ATS score is ${alert.matchProb}% — this needs to improve before the next placement drive.`,
                      severity: 'critical',
                      senderName: user.tpcName || 'TPC Admin',
                      collegeName: college,
                    });
                    showToast(`Nudge sent to ${alert.name}`);
                  }} className="px-3 py-1.5 bg-violet-600 text-white rounded-lg text-xs font-bold hover:bg-violet-700 transition flex items-center gap-1">
                    <PhoneCall className="w-3 h-3" /> Nudge
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TpcRiskAlerts;
