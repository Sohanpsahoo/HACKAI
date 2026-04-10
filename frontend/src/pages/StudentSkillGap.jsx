import React, { useState, useRef } from 'react';
import { FileCheck, CheckCircle2, AlertTriangle, Upload, ArrowRight, BookOpen, TrendingUp, Activity, Sparkles, Loader2 } from 'lucide-react';
import { saveStudentCrewResult } from '../data/studentDataStore';

const statusColors = {
  strong: 'text-emerald-400',
  good: 'text-blue-400',
  moderate: 'text-amber-400',
  weak: 'text-rose-400',
};

const barColors = {
  strong: 'bg-emerald-500',
  good: 'bg-blue-500',
  moderate: 'bg-amber-500',
  weak: 'bg-rose-500',
};

const AGENT_LABELS = [
  { key: 'resumeAnalysis', label: 'Resume Analyst', icon: '1' },
  { key: 'jobSearch', label: 'Job Search', icon: '2' },
  { key: 'jobMatches', label: 'Job Matcher', icon: '3' },
  { key: 'careerRoadmap', label: 'Career Roadmap', icon: '4' },
  { key: 'coachTips', label: 'Resume Coach', icon: '5' },
];

const StudentSkillGap = () => {
  const [file, setFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [agentStatus, setAgentStatus] = useState({}); // { resumeAnalysis: 'running'|'done'|'error' }
  const [crewResult, setCrewResult] = useState(() => {
    const saved = localStorage.getItem('hackai_crew_result');
    return saved ? JSON.parse(saved) : null;
  });
  const fileInputRef = useRef(null);

  const analysisResult = crewResult?.resumeAnalysis || null;

  const handleClear = () => {
    setFile(null);
    setCrewResult(null);
    setAgentStatus({});
    localStorage.removeItem('hackai_crew_result');
    localStorage.removeItem('hackai_resume_analysis');
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
  };

  // Helper: save partial crew result to localStorage (for this student's display only)
  const saveCrewResult = (updater) => {
    setCrewResult(prev => {
      const next = { ...(prev || {}), ...updater };
      localStorage.setItem('hackai_crew_result', JSON.stringify(next));
      if (next.resumeAnalysis) {
        localStorage.setItem('hackai_resume_analysis', JSON.stringify(next.resumeAnalysis));
      }
      return next;
    });
  };

  // Save FINAL result to shared store (for TPC analytics) — called once at the end
  const saveFinalToStore = () => {
    const finalResult = JSON.parse(localStorage.getItem('hackai_crew_result') || 'null');
    if (finalResult) {
      const user = JSON.parse(localStorage.getItem('hackai_user') || '{}');
      saveStudentCrewResult(user, finalResult);
    }
  };

  const handleRunCrew = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setAgentStatus({});

    // 1) First: extract text by sending PDF to resume agent
    const formData = new FormData();
    formData.append('resume', file);

    // ── Agent 1: Resume Analyst (blocks first, gives us resumeText for others) ──
    setAgentStatus(s => ({ ...s, resumeAnalysis: 'running' }));
    let resumeText = '';
    try {
      const res = await fetch('http://127.0.0.1:5001/api/agent/resume', {
        method: 'POST', body: formData,
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      const data = await res.json();
      saveCrewResult({ resumeAnalysis: data });
      setAgentStatus(s => ({ ...s, resumeAnalysis: 'done' }));

      // We need the resume text for subsequent agents. Read it from the file again via a special approach.
      // Actually, let's read it from the PDF on the client side... but we can't parse PDFs client-side easily.
      // Instead, we'll send the file to all agents that need it, OR send skills as context.
      // The simplest: extract key info from the analysis to send as text context.
      const skillNames = (data.skills || []).map(s => `${s.name} (${s.status}, ${s.level}%)`).join(', ');
      const suggestions = (data.suggestions || []).map(s => s.text).join('. ');
      resumeText = `ATS Score: ${data.atsScore}. Skills: ${skillNames}. Suggestions: ${suggestions}`;
    } catch (e) {
      setAgentStatus(s => ({ ...s, resumeAnalysis: 'error' }));
      console.error('Resume agent failed:', e);
    }

    if (!resumeText) {
      setIsAnalyzing(false);
      return;
    }

    // ── Agents 2-5: Run in parallel using JSON body ─────────────────────────
    const runJsonAgent = async (url, body, key) => {
      setAgentStatus(s => ({ ...s, [key]: 'running' }));
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed');
        const data = await res.json();
        setAgentStatus(s => ({ ...s, [key]: 'done' }));
        return data;
      } catch (e) {
        setAgentStatus(s => ({ ...s, [key]: 'error' }));
        console.error(`${key} failed:`, e);
        return null;
      }
    };

    // Fire all 4 remaining agents in parallel
    const [jobSearchData, roadmapData, coachData] = await Promise.all([
      runJsonAgent('http://127.0.0.1:5001/api/agent/jobs', { resumeText }, 'jobSearch'),
      runJsonAgent('http://127.0.0.1:5001/api/agent/roadmap', { resumeText }, 'careerRoadmap'),
      runJsonAgent('http://127.0.0.1:5001/api/agent/coach', { resumeText }, 'coachTips'),
    ]);

    // Save partial results as they come
    if (jobSearchData) saveCrewResult({ jobSearch: jobSearchData });
    if (roadmapData) saveCrewResult({ careerRoadmap: roadmapData });
    if (coachData) saveCrewResult({ coachTips: coachData });

    // Agent 3: Job Matcher (needs job search results)
    if (jobSearchData) {
      const matchData = await runJsonAgent('http://127.0.0.1:5001/api/agent/match', {
        resumeText,
        jobs: jobSearchData,
      }, 'jobMatches');
      if (matchData) saveCrewResult({ jobMatches: matchData });
    } else {
      setAgentStatus(s => ({ ...s, jobMatches: 'error' }));
    }

    // Save final result to shared store for TPC analytics (only once)
    saveFinalToStore();
    setIsAnalyzing(false);
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6 relative">

      {/* Agent Progress Overlay */}
      {isAnalyzing && (
        <div className="absolute inset-0 z-50 bg-slate-950/60 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-8">
          <Sparkles className="w-10 h-10 text-indigo-400 animate-pulse mb-4" />
          <h2 className="text-xl font-bold text-white mb-4">CrewAI Agents Working...</h2>
          <div className="flex flex-col gap-2 w-full max-w-sm">
            {AGENT_LABELS.map((a) => {
              const st = agentStatus[a.key];
              return (
                <div key={a.key} className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border transition-all ${
                  st === 'done' ? 'bg-emerald-500/10 border-emerald-500/30' :
                  st === 'running' ? 'bg-indigo-500/10 border-indigo-500/30' :
                  st === 'error' ? 'bg-rose-500/10 border-rose-500/30' :
                  'bg-slate-800/30 border-slate-700/30'
                }`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    st === 'done' ? 'bg-emerald-500 text-white' :
                    st === 'running' ? 'bg-indigo-500 text-white' :
                    st === 'error' ? 'bg-rose-500 text-white' :
                    'bg-slate-700 text-slate-400'
                  }`}>
                    {st === 'done' ? <CheckCircle2 className="w-4 h-4" /> :
                     st === 'running' ? <Loader2 className="w-4 h-4 animate-spin" /> :
                     st === 'error' ? '!' : a.icon}
                  </div>
                  <span className={`text-sm font-medium ${
                    st === 'done' ? 'text-emerald-400' :
                    st === 'running' ? 'text-indigo-300' :
                    st === 'error' ? 'text-rose-400' :
                    'text-slate-500'
                  }`}>{a.label}</span>
                  {st === 'done' && <span className="ml-auto text-xs text-emerald-500 font-bold">Complete</span>}
                  {st === 'running' && <span className="ml-auto text-xs text-indigo-400">Running...</span>}
                  {st === 'error' && <span className="ml-auto text-xs text-rose-400">Failed</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-xl border border-purple-500/20">
              <FileCheck className="w-6 h-6 text-purple-400" />
            </div>
            Skill Gap Analysis & Resume
          </h1>
          <p className="text-slate-400 text-sm mt-2 ml-14">CrewAI multi-agent skill assessment and resume optimization</p>
        </div>
        <div className="flex items-center gap-3">
          <input type="file" accept=".pdf" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
          <div className="flex items-center gap-2">
            {crewResult && (
              <button onClick={handleClear} className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 rounded-xl text-sm font-bold transition-all">Clear Data</button>
            )}
            {!file && !crewResult && (
              <button onClick={() => fileInputRef.current.click()} className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-purple-600/20 transition-all flex items-center gap-2">
                <Upload className="w-4 h-4" /> Upload Resume
              </button>
            )}
            {!file && crewResult && (
              <button onClick={() => fileInputRef.current.click()} className="px-5 py-2.5 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-xl text-sm font-medium transition-all flex items-center gap-2">
                <Upload className="w-4 h-4" /> Update Resume
              </button>
            )}
            {file && (
              <button onClick={() => fileInputRef.current.click()} className="px-4 py-2.5 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-xl text-sm font-medium transition-all max-w-[200px] truncate" title={file.name}>{file.name}</button>
            )}
            {file && (
              <button onClick={handleRunCrew} disabled={isAnalyzing} className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 disabled:opacity-50">
                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
                {isAnalyzing ? 'Running...' : 'Run AI Crew'}
              </button>
            )}
          </div>
        </div>
      </div>

      {!analysisResult ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-slate-700/50 rounded-2xl bg-slate-800/10 mt-4">
          <div className="w-20 h-20 bg-purple-500/10 rounded-full flex items-center justify-center mb-6">
            <Upload className="w-10 h-10 text-purple-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">No Resume Analysis Yet</h2>
          <p className="text-slate-400 max-w-md mx-auto mb-4">Upload your resume to trigger the CrewAI multi-agent analysis. Results appear progressively as each agent completes.</p>
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {['ATS Score & Skills', 'Job Search', 'Job Matching', 'Career Roadmap', 'Resume Coach'].map((item, i) => (
              <span key={i} className="text-xs px-3 py-1.5 bg-purple-500/10 text-purple-300 border border-purple-500/20 rounded-full font-medium">{item}</span>
            ))}
          </div>
          <button onClick={() => fileInputRef.current.click()} className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold shadow-lg shadow-purple-600/20 transition-all flex items-center gap-2">
            <Upload className="w-5 h-5" /> Select Resume PDF
          </button>
        </div>
      ) : (
        <>
          {/* ATS Score Banner */}
          <div className="glass-panel p-6 rounded-2xl border border-purple-500/20 bg-gradient-to-r from-purple-600/5 to-indigo-600/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">CrewAI Analysis Complete</h2>
                  <p className="text-sm text-slate-400">ATS Score: <span className="text-emerald-400 font-bold">{analysisResult.atsScore}/100</span></p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-emerald-400">{analysisResult.atsScore}</div>
                <div className="text-[10px] text-slate-500 uppercase font-bold">ATS Score</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* Skill Map */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800">
              <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-400" /> Skill Proficiency Map
              </h2>
              <div className="space-y-4">
                {(analysisResult.skills || []).map((skill, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium text-white">{skill.name}</span>
                      <span className={`text-xs font-bold ${statusColors[skill.status] || 'text-slate-400'}`}>{skill.level}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${barColors[skill.status] || 'bg-slate-500'}`} style={{ width: `${skill.level}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Suggestions */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800">
              <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-400" /> AI Resume Suggestions
              </h2>
              <div className="space-y-3">
                {(analysisResult.suggestions || []).map((item, i) => (
                  <div key={i} className={`p-3 rounded-lg border flex items-start gap-3 ${
                    item.type === 'critical' ? 'bg-rose-500/5 border-rose-500/20' :
                    item.type === 'improvement' ? 'bg-amber-500/5 border-amber-500/20' :
                    'bg-emerald-500/5 border-emerald-500/20'
                  }`}>
                    {item.type === 'critical' && <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />}
                    {item.type === 'improvement' && <ArrowRight className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />}
                    {item.type === 'good' && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />}
                    <span className="text-sm text-slate-300 flex-1">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Skill Gaps */}
          <div className="glass-panel p-6 rounded-2xl border border-rose-500/20">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-400" /> Critical Skill Gaps
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {(analysisResult.skills || []).filter(s => s.status === 'weak' || s.status === 'moderate').map((skill, i) => (
                <div key={i} className="p-4 rounded-xl bg-slate-800/40 border border-slate-700 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">{skill.name}</span>
                    <span className={`text-xs font-bold ${statusColors[skill.status]}`}>{skill.level}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${barColors[skill.status]}`} style={{ width: `${skill.level}%` }}></div>
                  </div>
                  <button className="w-full py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1">
                    Add to Roadmap <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {(analysisResult.skills || []).filter(s => s.status === 'weak' || s.status === 'moderate').length === 0 && (
                <div className="col-span-3 text-center py-6 text-slate-400 text-sm">No critical gaps! Keep it up.</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentSkillGap;
