import React, { useState, useEffect } from 'react';
import { Briefcase, Search, MapPin, Clock, ExternalLink, Bookmark, BookmarkCheck, Filter, TrendingUp, Building2, Star, Upload, Globe, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { applyToJob } from '../data/studentDataStore';

const statusConfig = {
  'applied': { label: 'Applied', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  'interview': { label: 'Interview', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  'shortlisted': { label: 'Shortlisted', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  'not-applied': { label: 'Not Applied', color: 'bg-slate-700/30 text-slate-400 border-slate-600/30' },
  'rejected': { label: 'Rejected', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
};

const sourceColors = {
  'LinkedIn': 'text-blue-400',
  'Indeed': 'text-purple-400',
  'Naukri': 'text-emerald-400',
  'Glassdoor': 'text-green-400',
  'Internshala': 'text-cyan-400',
  'AngelList': 'text-rose-400',
};

const StudentJobTracker = () => {
  const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
  const [crewResult, setCrewResult] = useState(JSON.parse(localStorage.getItem('hackai_crew_result') || 'null'));
  
  const jobMatches = crewResult?.jobMatches || [];
  
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedJustNow, setAppliedJustNow] = useState(null);

  const filtered = jobMatches.filter(j => {
    if (filter !== 'all' && j.status !== filter) return false;
    if (searchTerm && !j.company?.toLowerCase().includes(searchTerm.toLowerCase()) && !j.role?.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleApply = (job) => {
    if (job.status === 'not-applied') {
      // 1. Update local UI state
      const newCrewResult = { ...crewResult };
      const jobIdx = newCrewResult.jobMatches.findIndex(j => j.company === job.company && j.role === job.role);
      if (jobIdx !== -1) {
        newCrewResult.jobMatches[jobIdx].status = 'applied';
        setCrewResult(newCrewResult);
        localStorage.setItem('hackai_crew_result', JSON.stringify(newCrewResult));

        // 2. Sync to TPC Database (shared student store)
        applyToJob(user.phone, job.company, job.role);
        
        // 3. Show visually applied feedback for a brief moment
        setAppliedJustNow(`${job.company}-${job.role}`);
        setTimeout(() => setAppliedJustNow(null), 3000);
      }
    }
    // Also navigate there manually
    if (job.url) window.open(job.url, '_blank', 'noreferrer');
  };

  // No data state
  if (!crewResult || jobMatches.length === 0) {
    return (
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
              <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                <Briefcase className="w-6 h-6 text-indigo-400" />
              </div>
              Job Tracker & AI Matches
            </h1>
            <p className="text-slate-400 text-sm mt-2 ml-14">AI-powered job recommendations ranked by your selection probability</p>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center p-16 text-center border-2 border-dashed border-slate-700/50 rounded-2xl bg-slate-800/10">
          <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mb-6">
            <Search className="w-10 h-10 text-indigo-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">No AI Job Matches Yet</h2>
          <p className="text-slate-400 max-w-md mx-auto mb-6">
            Upload your resume on the <strong className="text-purple-400">Skill Gap & Resume</strong> page to trigger the CrewAI Job Search and Job Matcher agents.
          </p>
          <Link to="/student/skill-gap" className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2">
            <Upload className="w-5 h-5" /> Go to Resume Upload
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
              <Briefcase className="w-6 h-6 text-indigo-400" />
            </div>
            Job Tracker & AI Matches
          </h1>
          <p className="text-slate-400 text-sm mt-2 ml-14">AI-powered job recommendations from LinkedIn, Indeed, Naukri & more</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Matches', value: jobMatches.length, color: 'blue' },
          { label: 'High Match (>80%)', value: jobMatches.filter(j => j.match >= 80).length, color: 'emerald' },
          { label: 'Internships', value: jobMatches.filter(j => j.type === 'Internship').length, color: 'indigo' },
          { label: 'Full-time', value: jobMatches.filter(j => j.type === 'Full-time').length, color: 'amber' },
        ].map((stat, i) => (
          <div key={i} className={`glass-panel p-4 rounded-xl border border-${stat.color}-500/20 flex items-center gap-3`}>
            <div className={`w-10 h-10 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
              <span className={`text-lg font-black text-${stat.color}-400`}>{stat.value}</span>
            </div>
            <div className="text-xs text-slate-400 font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Search + Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text" placeholder="Search companies or roles..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/50 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500/50 text-white"
          />
        </div>
        <div className="flex items-center gap-2">
          {['all', 'not-applied'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all capitalize ${
                filter === f ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' : 'text-slate-400 border-slate-700 hover:border-slate-600'
              }`}
            >
              {f === 'all' ? 'All' : f.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Job Cards */}
      <div className="flex flex-col gap-3">
        {filtered.map((job, idx) => (
          <div key={idx} className="glass-panel p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors flex items-center gap-5">
            {/* Company avatar */}
            <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-6 h-6 text-slate-400" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <div className="text-base font-bold text-white truncate">{job.company}</div>
                <span className={`text-xs font-semibold px-2 py-0.5 border rounded-full ${statusConfig[job.status]?.color || statusConfig['not-applied'].color}`}>
                  {statusConfig[job.status]?.label || 'Not Applied'}
                </span>
              </div>
              <div className="text-sm text-slate-400">{job.role}</div>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{job.type}</span>
                {job.source && <span className={`flex items-center gap-1 ${sourceColors[job.source] || 'text-slate-400'}`}><Globe className="w-3 h-3" />{job.source}</span>}
                {job.deadline && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.deadline}</span>}
              </div>
              {job.recommendation && (
                <div className="text-xs text-blue-300/70 mt-1.5 italic">{job.recommendation}</div>
              )}
            </div>

            {/* Match Score */}
            <div className="flex flex-col items-center gap-1 flex-shrink-0 w-20">
              <div className={`text-xl font-black ${job.match >= 85 ? 'text-emerald-400' : job.match >= 70 ? 'text-amber-400' : 'text-slate-400'}`}>
                {job.match}%
              </div>
              <div className="text-[10px] text-slate-500 uppercase font-bold">Match</div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {job.url && job.status === 'not-applied' && (
                <button onClick={() => handleApply(job)} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition flex items-center gap-1 shadow-lg shadow-blue-500/20">
                  Apply <ExternalLink className="w-3 h-3" />
                </button>
              )}
              {job.status !== 'not-applied' && (
                <div className={`px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-1 
                  ${appliedJustNow === `${job.company}-${job.role}` ? 'bg-emerald-500 text-white ring-2 ring-emerald-400/50 shadow-emerald-500/50 transition-all' : statusConfig[job.status]?.color}`}>
                  {appliedJustNow === `${job.company}-${job.role}` ? <CheckCircle2 className="w-3.5 h-3.5" /> : <BookmarkCheck className="w-3.5 h-3.5" />}
                  {appliedJustNow === `${job.company}-${job.role}` ? 'Application Recorded!' : statusConfig[job.status]?.label}
                </div>
              )}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No jobs found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentJobTracker;
