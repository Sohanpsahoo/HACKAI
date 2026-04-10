import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Video, Mic, MicOff, VideoOff, Clock, Star, ChevronRight, Play, Calendar, BarChart3, Award, Brain, X, CheckCircle2, AlertTriangle, TrendingUp, ArrowRight, Loader2, Volume2, VolumeX, StopCircle } from 'lucide-react';

const AI_URL = `\${import.meta.env.VITE_AI_URL}`;

const INTERVIEW_TYPES = [
  { key: 'technical', label: 'Technical DSA', desc: 'Algorithmic problem solving', icon: Brain },
  { key: 'system-design', label: 'System Design', desc: 'Architecture & scalability', icon: BarChart3 },
  { key: 'behavioral', label: 'Behavioral', desc: 'STAR method & soft skills', icon: Mic },
];

const pastInterviews = [
  { id: 1, company: 'Google', role: 'SDE Intern', date: '2 days ago', score: 82, feedback: 'Strong in algorithms, improve system design answers', duration: '28 min' },
  { id: 2, company: 'Amazon', role: 'Backend Dev', date: '5 days ago', score: 74, feedback: 'Good communication, practice time complexity analysis', duration: '32 min' },
  { id: 3, company: 'Stripe', role: 'React Developer', date: '1 week ago', score: 91, feedback: 'Excellent React knowledge. Minor gaps in testing concepts', duration: '25 min' },
];

// ── Main Component ──────────────────────────────────────────────────────────
const StudentMockInterviews = () => {
  const [mode, setMode] = useState('lobby'); // lobby | setup | session | analysis
  const [selectedType, setSelectedType] = useState('technical');
  const [customPrompt, setCustomPrompt] = useState('');
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [qaPairs, setQaPairs] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [timer, setTimer] = useState(0);
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [toast, setToast] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  // ── Camera ──────────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraOn(true);
      setMicOn(true);
    } catch (err) {
      console.error('Camera error:', err);
      showToast('Camera access denied. Please allow camera permissions.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }, []);

  const toggleCamera = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) { videoTrack.enabled = !videoTrack.enabled; setCameraOn(videoTrack.enabled); }
    }
  };

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) { audioTrack.enabled = !audioTrack.enabled; setMicOn(audioTrack.enabled); }
    }
  };

  // ── Text-to-Speech (AI asks questions) ────────────────────────────────
  const speakText = useCallback((text) => {
    return new Promise((resolve) => {
      if (!synthRef.current) { resolve(); return; }
      synthRef.current.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.95;
      utter.pitch = 1;
      utter.volume = 1;
      // Try to pick a good English voice
      const voices = synthRef.current.getVoices();
      const preferred = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en')) ||
                        voices.find(v => v.lang.startsWith('en-'));
      if (preferred) utter.voice = preferred;
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => { setIsSpeaking(false); resolve(); };
      utter.onerror = () => { setIsSpeaking(false); resolve(); };
      synthRef.current.speak(utter);
    });
  }, []);

  // ── Speech-to-Text (User answers) ────────────────────────────────────
  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { showToast('Speech recognition not supported in this browser. Use Chrome.'); return; }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    let finalTranscript = currentAnswer;

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      setCurrentAnswer(finalTranscript + interim);
    };

    recognition.onerror = (e) => {
      console.error('Speech error:', e.error);
      if (e.error !== 'no-speech') setIsListening(false);
    };

    recognition.onend = () => {
      // Auto-restart if we haven't explicitly stopped
      if (isListening && recognitionRef.current) {
        try { recognitionRef.current.start(); } catch (e) { /* ignore */ }
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, [currentAnswer, isListening]);

  const stopListening = useCallback(() => {
    setIsListening(false);
    if (recognitionRef.current) {
      recognitionRef.current.onend = null; // prevent auto-restart
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
  }, []);

  // ── Timer ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (mode === 'session') {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [mode]);

  // ── Auto-start camera when session begins ─────────────────────────────
  useEffect(() => {
    if (mode === 'session' && videoRef.current && !streamRef.current) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
          setCameraOn(true);
          setMicOn(true);
        })
        .catch(err => {
          console.error('Camera error:', err);
          showToast('Camera access denied. Please allow camera permissions.');
        });
    }
  }, [mode]);

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // ── Generate Questions ────────────────────────────────────────────────
  const handleStartInterview = async () => {
    setIsLoading(true);
    const topic = customPrompt.trim() || INTERVIEW_TYPES.find(t => t.key === selectedType)?.label || 'Technical';
    try {
      const res = await fetch(`${AI_URL}/api/mock-interview/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, difficulty: 'Medium', count: 5 }),
      });
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setQuestions(data);
        setCurrentQ(0);
        setQaPairs([]);
        setTimer(0);
        setMode('session');
        await startCamera();
        // Wait a beat then ask first question
        setTimeout(async () => {
          await speakText(`Welcome to your ${topic} mock interview. Let's begin. Question 1: ${data[0].question}`);
          startListening();
        }, 1500);
      } else {
        showToast('Failed to generate questions. Try again.');
      }
    } catch (err) {
      console.error(err);
      showToast('Cannot connect to AI server. Make sure it is running on port 5001.');
    }
    setIsLoading(false);
  };

  // ── Save Answer & Move to Next ────────────────────────────────────────
  const handleNextQuestion = async () => {
    stopListening();
    const answer = currentAnswer.trim() || '(No answer provided)';
    const updatedPairs = [...qaPairs, { question: questions[currentQ].question, answer }];
    setQaPairs(updatedPairs);
    setCurrentAnswer('');

    if (currentQ + 1 < questions.length) {
      const nextIdx = currentQ + 1;
      setCurrentQ(nextIdx);
      await speakText(`Good. Moving to question ${nextIdx + 1}: ${questions[nextIdx].question}`);
      startListening();
    } else {
      // All questions done
      await speakText('That concludes the interview. Click Analyze to get your results.');
      showToast('Interview complete! Click "Analyze Performance" button.');
    }
  };

  // ── Analyze Interview ─────────────────────────────────────────────────
  const handleAnalyze = async () => {
    // Save final answer if not saved
    let finalPairs = qaPairs;
    if (currentQ < questions.length && currentAnswer.trim()) {
      stopListening();
      finalPairs = [...qaPairs, { question: questions[currentQ].question, answer: currentAnswer.trim() }];
      setQaPairs(finalPairs);
    }
    stopListening();
    stopCamera();
    synthRef.current?.cancel();
    if (timerRef.current) clearInterval(timerRef.current);

    setIsLoading(true);
    setMode('analysis');
    try {
      const topic = customPrompt.trim() || INTERVIEW_TYPES.find(t => t.key === selectedType)?.label || 'Technical';
      const res = await fetch(`${AI_URL}/api/mock-interview/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, qaPairs: finalPairs }),
      });
      const data = await res.json();
      setAnalysisResult(data);
    } catch (err) {
      console.error(err);
      showToast('Failed to analyze. Check AI server.');
    }
    setIsLoading(false);
  };

  // ── End Session ───────────────────────────────────────────────────────
  const handleEndSession = () => {
    stopListening();
    stopCamera();
    synthRef.current?.cancel();
    if (timerRef.current) clearInterval(timerRef.current);
    setMode('lobby');
    setQuestions([]);
    setQaPairs([]);
    setCurrentQ(0);
    setCurrentAnswer('');
    setAnalysisResult(null);
    setTimer(0);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      stopListening();
      synthRef.current?.cancel();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // ════════════════════════════════════════════════════════════════════════
  //  RENDER: ANALYSIS VIEW
  // ════════════════════════════════════════════════════════════════════════
  if (mode === 'analysis') {
    const r = analysisResult;
    return (
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        {/* Toast */}
        {toast && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-500 text-white rounded-xl shadow-2xl font-bold text-sm animate-pulse">{toast}</div>}

        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20"><BarChart3 className="w-6 h-6 text-indigo-400" /></div>
            Interview Analysis
          </h1>
          <button onClick={handleEndSession} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-sm font-medium hover:bg-slate-700 transition flex items-center gap-2">
            <ArrowRight className="w-4 h-4" /> Back to Studio
          </button>
        </div>

        {isLoading ? (
          <div className="glass-panel p-16 rounded-2xl border border-indigo-500/20 flex flex-col items-center justify-center">
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Analyzing Your Performance...</h2>
            <p className="text-slate-400 text-sm">CrewAI is evaluating your answers against industry standards</p>
          </div>
        ) : r ? (
          <>
            {/* Score Cards */}
            <div className="grid grid-cols-5 gap-4">
              {[
                { label: 'Overall', value: r.overallScore, color: 'indigo' },
                { label: 'Communication', value: r.communication, color: 'blue' },
                { label: 'Technical', value: r.technicalAccuracy, color: 'emerald' },
                { label: 'Problem Solving', value: r.problemSolving, color: 'amber' },
                { label: 'Confidence', value: r.confidence, color: 'purple' },
              ].map((s, i) => (
                <div key={i} className="glass-panel p-4 rounded-xl border border-slate-700 text-center">
                  <div className={`text-3xl font-black text-${s.color}-400`}>{s.value || 0}</div>
                  <div className="text-xs text-slate-400 font-bold mt-1">{s.label}</div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full mt-2 overflow-hidden">
                    <div className={`h-full bg-${s.color}-500 rounded-full`} style={{ width: `${s.value || 0}%` }}></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-700">
              <h3 className="text-sm font-bold text-white mb-2">Summary</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{r.summary}</p>
            </div>

            {/* Strengths & Improvements */}
            <div className="grid grid-cols-2 gap-6">
              <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20">
                <h3 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Strengths</h3>
                <div className="space-y-2">
                  {(r.strengths || []).map((s, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                      {s}
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-panel p-5 rounded-2xl border border-amber-500/20">
                <h3 className="text-sm font-bold text-amber-400 mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Areas to Improve</h3>
                <div className="space-y-2">
                  {(r.improvements || []).map((s, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2 flex-shrink-0"></div>
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Per-Question Feedback */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-700">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2"><Brain className="w-4 h-4 text-indigo-400" /> Question-by-Question Feedback</h3>
              <div className="space-y-4">
                {(r.questionFeedback || []).map((qf, i) => (
                  <div key={i} className="p-4 bg-slate-800/40 rounded-xl border border-slate-700">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-400">Q{qf.questionId || i + 1}</span>
                      <span className={`text-sm font-black ${(qf.score || 0) >= 70 ? 'text-emerald-400' : (qf.score || 0) >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                        {qf.score || 0}/100
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 mb-1">{qf.feedback}</p>
                    {qf.missed && <p className="text-xs text-rose-400 mt-1">Missed: {qf.missed}</p>}
                  </div>
                ))}
              </div>
            </div>

            {/* Q&A Transcript */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-700">
              <h3 className="text-sm font-bold text-white mb-4">Interview Transcript</h3>
              <div className="space-y-3">
                {qaPairs.map((qa, i) => (
                  <div key={i} className="p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
                    <div className="text-xs font-bold text-indigo-400 mb-1">Q{i + 1}: {qa.question}</div>
                    <div className="text-sm text-slate-300">{qa.answer}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="glass-panel p-16 rounded-2xl text-center border border-slate-700">
            <p className="text-slate-400">Analysis failed. Please try again.</p>
            <button onClick={handleEndSession} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold">Back to Studio</button>
          </div>
        )}
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  //  RENDER: INTERVIEW SESSION
  // ════════════════════════════════════════════════════════════════════════
  if (mode === 'session') {
    const q = questions[currentQ];
    const progress = questions.length > 0 ? ((qaPairs.length) / questions.length) * 100 : 0;
    const isLastQ = currentQ >= questions.length - 1;
    const allDone = qaPairs.length >= questions.length;

    return (
      <div className="max-w-6xl mx-auto flex flex-col gap-4">
        {toast && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-500 text-white rounded-xl shadow-2xl font-bold text-sm animate-pulse">{toast}</div>}

        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Clock className="w-4 h-4" />
              <span className="font-mono font-bold text-white">{formatTime(timer)}</span>
            </div>
            <div className="text-xs text-slate-500">Question {Math.min(currentQ + 1, questions.length)} of {questions.length}</div>
          </div>
          <div className="flex items-center gap-3">
            {!allDone && (
              <button onClick={handleAnalyze}
                className="px-4 py-2 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-xl text-sm font-bold hover:bg-amber-500/20 transition flex items-center gap-2">
                <BarChart3 className="w-4 h-4" /> Analyze Now
              </button>
            )}
            <button onClick={handleEndSession} className="px-4 py-2 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-xl text-sm font-bold hover:bg-rose-500/20 transition flex items-center gap-2">
              <X className="w-4 h-4" /> End
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>

        <div className="grid grid-cols-3 gap-4" style={{ height: 'calc(100vh - 240px)' }}>
          {/* Camera Feed */}
          <div className="col-span-2 relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-900">
            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" style={{ transform: 'scaleX(-1)' }} />

            {/* Overlay Controls */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3">
              <button onClick={toggleCamera}
                className={`p-3 rounded-full ${cameraOn ? 'bg-slate-800/80 text-white' : 'bg-rose-600 text-white'} backdrop-blur-sm border border-slate-600/50 transition hover:scale-110`}>
                {cameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
              <button onClick={toggleMic}
                className={`p-3 rounded-full ${micOn ? 'bg-slate-800/80 text-white' : 'bg-rose-600 text-white'} backdrop-blur-sm border border-slate-600/50 transition hover:scale-110`}>
                {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>
            </div>

            {/* AI Speaking Indicator */}
            {isSpeaking && (
              <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-indigo-600/90 rounded-full backdrop-blur-sm">
                <Volume2 className="w-4 h-4 text-white animate-pulse" />
                <span className="text-xs font-bold text-white">AI Speaking...</span>
              </div>
            )}

            {/* Listening Indicator */}
            {isListening && !isSpeaking && (
              <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-emerald-600/90 rounded-full backdrop-blur-sm">
                <Mic className="w-4 h-4 text-white animate-pulse" />
                <span className="text-xs font-bold text-white">Listening...</span>
              </div>
            )}

            {/* Timer overlay */}
            <div className="absolute top-4 right-4 px-3 py-1.5 bg-slate-900/80 rounded-full backdrop-blur-sm border border-slate-600/50">
              <span className="text-sm font-mono font-bold text-white">{formatTime(timer)}</span>
            </div>
          </div>

          {/* Right Panel: Question + Answer + Controls */}
          <div className="flex flex-col gap-3 h-full">
            {/* Current Question */}
            <div className="glass-panel p-4 rounded-2xl border border-indigo-500/30 flex-shrink-0">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-indigo-400 uppercase">Question {currentQ + 1}</span>
                <button onClick={() => speakText(q?.question || '')} className="text-slate-400 hover:text-indigo-400 transition" title="Repeat question">
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-white font-medium leading-relaxed">{q?.question || 'Loading...'}</p>
              {q?.expectedTopics && (
                <div className="flex gap-1 mt-2 flex-wrap">
                  {q.expectedTopics.map((t, i) => (
                    <span key={i} className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] rounded border border-indigo-500/20 font-medium">{t}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Live Answer Transcription */}
            <div className="glass-panel p-4 rounded-2xl border border-emerald-500/20 flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-emerald-400 uppercase">Your Answer</span>
                {isListening ? (
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] text-emerald-400">Recording</span>
                  </div>
                ) : (
                  <span className="text-[10px] text-slate-500">Paused</span>
                )}
              </div>
              <div className="flex-1 overflow-y-auto">
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {currentAnswer || <span className="text-slate-600 italic">Start speaking your answer...</span>}
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col gap-2 flex-shrink-0">
              {!isListening ? (
                <button onClick={startListening}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-600/20 transition flex items-center justify-center gap-2">
                  <Mic className="w-4 h-4" /> Start Speaking
                </button>
              ) : (
                <button onClick={stopListening}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-rose-600/20 transition flex items-center justify-center gap-2">
                  <StopCircle className="w-4 h-4" /> Pause Recording
                </button>
              )}

              {!allDone ? (
                <button onClick={handleNextQuestion}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/20 transition flex items-center justify-center gap-2">
                  <ArrowRight className="w-4 h-4" /> {isLastQ ? 'Finish & Record' : 'Next Question'}
                </button>
              ) : (
                <button onClick={handleAnalyze}
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-sm font-bold shadow-lg transition flex items-center justify-center gap-2 animate-pulse">
                  <BarChart3 className="w-4 h-4" /> Analyze Performance
                </button>
              )}
            </div>

            {/* Answered Questions List */}
            {qaPairs.length > 0 && (
              <div className="glass-panel p-3 rounded-xl border border-slate-700 flex-shrink-0 max-h-32 overflow-y-auto">
                <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Answered ({qaPairs.length}/{questions.length})</div>
                {qaPairs.map((qa, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-400 py-0.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                    <span className="truncate">Q{i + 1}: {qa.answer.slice(0, 50)}...</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  //  RENDER: SETUP PAGE (choose topic + prompt)
  // ════════════════════════════════════════════════════════════════════════
  if (mode === 'setup') {
    return (
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        {toast && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-500 text-white rounded-xl shadow-2xl font-bold text-sm">{toast}</div>}

        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20"><Brain className="w-6 h-6 text-indigo-400" /></div>
            Configure Your Interview
          </h1>
          <button onClick={() => setMode('lobby')} className="text-slate-400 hover:text-white transition"><X className="w-5 h-5" /></button>
        </div>

        {/* Interview Type Selection */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-700">
          <h3 className="text-sm font-bold text-white mb-4">Select Interview Type</h3>
          <div className="grid grid-cols-3 gap-4">
            {INTERVIEW_TYPES.map((type) => (
              <button key={type.key} onClick={() => setSelectedType(type.key)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedType === type.key
                    ? 'bg-indigo-500/10 border-indigo-500/40 ring-1 ring-indigo-500/30'
                    : 'bg-slate-800/30 border-slate-700 hover:border-slate-600'
                }`}>
                <type.icon className={`w-6 h-6 mb-2 ${selectedType === type.key ? 'text-indigo-400' : 'text-slate-500'}`} />
                <div className={`text-sm font-bold ${selectedType === type.key ? 'text-white' : 'text-slate-300'}`}>{type.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{type.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Prompt */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-700">
          <h3 className="text-sm font-bold text-white mb-3">Custom Prompt (Optional)</h3>
          <p className="text-xs text-slate-400 mb-3">Describe the role, company, or topics you want to practice. Leave empty for a general interview.</p>
          <textarea
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="e.g., Google SDE Intern - focus on arrays, linked lists, and dynamic programming..."
            className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 transition-all text-sm resize-none"
            rows={3}
          />
        </div>

        {/* Launch */}
        <button onClick={handleStartInterview} disabled={isLoading}
          className="w-full py-4 bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold rounded-2xl text-sm shadow-2xl shadow-indigo-500/20 transition-all flex items-center justify-center gap-3 disabled:opacity-60">
          {isLoading ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Generating Questions with CrewAI...</>
          ) : (
            <><Play className="w-5 h-5" /> Launch Interview Session</>
          )}
        </button>

        <div className="text-xs text-slate-500 text-center">
          Your camera and microphone will be activated. AI will ask questions via voice and record your spoken answers.
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  //  RENDER: LOBBY (default)
  // ════════════════════════════════════════════════════════════════════════
  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      {toast && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-500 text-white rounded-xl shadow-2xl font-bold text-sm">{toast}</div>}

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
            <Video className="w-6 h-6 text-emerald-400" />
          </div>
          Mock Interview Studio
        </h1>
        <p className="text-slate-400 text-sm mt-2 ml-14">AI-powered interview simulations with real-time feedback</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { icon: Video, label: 'Interviews Completed', value: pastInterviews.length, color: 'blue' },
          { icon: Star, label: 'Average Score', value: Math.round(pastInterviews.reduce((a, p) => a + p.score, 0) / pastInterviews.length) + '%', color: 'amber' },
          { icon: Clock, label: 'Total Practice Time', value: '6.2 hrs', color: 'emerald' },
          { icon: Award, label: 'Best Performance', value: Math.max(...pastInterviews.map(p => p.score)) + '%', color: 'purple' },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-4 rounded-xl border border-slate-700 flex items-center gap-3">
            <div className={`p-2 bg-${stat.color}-500/10 rounded-lg`}>
              <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
            </div>
            <div>
              <div className="text-xl font-black text-white">{stat.value}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Start New Interview */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-700">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Play className="w-5 h-5 text-indigo-400" /> Start a New Mock Interview</h2>
        <div className="grid grid-cols-3 gap-4 mb-4">
          {INTERVIEW_TYPES.map((type) => (
            <button key={type.key} onClick={() => { setSelectedType(type.key); setMode('setup'); }}
              className="p-4 rounded-xl bg-slate-800/40 border border-slate-700 hover:border-indigo-500/40 transition-all text-left group">
              <type.icon className="w-6 h-6 text-slate-500 group-hover:text-indigo-400 mb-2 transition" />
              <div className="font-bold text-white text-sm">{type.label}</div>
              <div className="text-xs text-slate-500 mt-0.5">{type.desc}</div>
            </button>
          ))}
        </div>
        <button onClick={() => setMode('setup')}
          className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2">
          <Video className="w-5 h-5" /> Launch AI Interview Session
        </button>
      </div>

      {/* Past Performance */}
      <div className="grid grid-cols-2 gap-6">
        {/* Scheduled Mocks */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-700">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2"><Calendar className="w-4 h-4 text-blue-400" /> Scheduled Mocks</h3>
          <div className="space-y-3">
            {[
              { company: 'Google', type: 'Technical DSA', time: 'Tomorrow, 10:00 AM', difficulty: 'Hard' },
              { company: 'Microsoft', type: 'System Design', time: 'Fri, 2:00 PM', difficulty: 'Medium' },
              { company: 'Meta', type: 'Behavioral', time: 'Next Mon, 11:00 AM', difficulty: 'Medium' },
            ].map((mock, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-700 hover:border-slate-600 transition cursor-pointer"
                onClick={() => { setCustomPrompt(`${mock.company} - ${mock.type}`); setMode('setup'); }}>
                <div>
                  <div className="font-bold text-white text-sm">{mock.company} - {mock.type}</div>
                  <div className="text-xs text-slate-500">{mock.time}</div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${
                  mock.difficulty === 'Hard' ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}>{mock.difficulty}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Past Interviews */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-700">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-emerald-400" /> Past Performance</h3>
          <div className="space-y-3">
            {pastInterviews.map((interview) => (
              <div key={interview.id} className="p-3 rounded-xl bg-slate-800/40 border border-slate-700">
                <div className="flex items-center justify-between mb-1">
                  <div className="font-bold text-white text-sm">{interview.company} - {interview.role}</div>
                  <span className={`text-sm font-black ${interview.score >= 80 ? 'text-emerald-400' : interview.score >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
                    {interview.score}%
                  </span>
                </div>
                <div className="text-xs text-slate-500">{interview.date} - {interview.duration}</div>
                <div className="text-xs text-slate-400 mt-1 flex items-start gap-1">
                  <TrendingUp className="w-3 h-3 text-amber-400 mt-0.5 flex-shrink-0" />
                  {interview.feedback}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentMockInterviews;
