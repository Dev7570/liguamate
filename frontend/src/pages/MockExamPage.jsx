/**
 * Mock Exam Page — Full IELTS/TOEFL Speaking Mock Exam with CEFR Diagnostic Scorecard
 */
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/mockexam.css';

const EXAM_CONFIG = {
  ielts: {
    label: 'IELTS Speaking',
    icon: '📋',
    color: '#3b82f6',
    scale: { min: 0, max: 9, label: 'Band Score' },
    criteria: ['Fluency & Coherence', 'Lexical Resource', 'Grammatical Range', 'Pronunciation'],
  },
  toefl: {
    label: 'TOEFL Speaking',
    icon: '📝',
    color: '#10b981',
    scale: { min: 0, max: 30, label: 'Score' },
    criteria: ['Delivery', 'Language Use', 'Topic Development', 'Pronunciation'],
  },
};

const CEFR_COLORS = {
  A1: '#ef4444', A2: '#f97316', B1: '#f59e0b', B2: '#3b82f6', C1: '#8b5cf6', C2: '#10b981',
};

const CEFR_EMOJIS = {
  A1: '🌱', A2: '🌿', B1: '🌳', B2: '⭐', C1: '🏆', C2: '👑',
};

export default function MockExamPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State
  const [testType, setTestType] = useState('ielts');
  const [phase, setPhase] = useState('select'); // 'select' | 'starting' | 'prep' | 'recording' | 'evaluating-part' | 'part-result' | 'finalizing' | 'scorecard' | 'history'
  const [sessionId, setSessionId] = useState(null);
  const [currentPart, setCurrentPart] = useState(null);
  const [currentPartIndex, setCurrentPartIndex] = useState(0);
  const [totalParts, setTotalParts] = useState(3);
  const [partsOverview, setPartsOverview] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [allPrompts, setAllPrompts] = useState([]);
  const [timing, setTiming] = useState({ prep: 0, speak: 90 });
  const [partLabel, setPartLabel] = useState('');

  // Timer states
  const [prepTimeLeft, setPrepTimeLeft] = useState(0);
  const [speakTimeLeft, setSpeakTimeLeft] = useState(0);

  // Results
  const [partResults, setPartResults] = useState([]);
  const [currentPartResult, setCurrentPartResult] = useState(null);
  const [scorecard, setScorecard] = useState(null);
  const [examHistory, setExamHistory] = useState([]);

  // Refs
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const prepTimerRef = useRef(null);
  const speakTimerRef = useRef(null);
  const sessionIdRef = useRef(null);
  const currentPartRef = useRef(null);
  const promptRef = useRef('');
  const partLabelRef = useRef('');

  // ─── Load history on mount & cleanup timers on unmount ──────────────────
  useEffect(() => {
    loadHistory();
    return () => {
      clearInterval(prepTimerRef.current);
      clearInterval(speakTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const loadHistory = async () => {
    try { const h = await api.getExamHistory(); setExamHistory(h); } catch {}
  };

  // ─── Start Exam ────────────────────────────────────────────────────────
  const startExam = async () => {
    setPhase('starting');
    try {
      const data = await api.startExam(testType);
      sessionIdRef.current = data.session_id;
      currentPartRef.current = data.current_part;
      promptRef.current = data.prompt;
      partLabelRef.current = data.part_label;
      setSessionId(data.session_id);
      setCurrentPart(data.current_part);
      setCurrentPartIndex(0);
      setTotalParts(data.total_parts);
      setPartsOverview(data.parts_overview || []);
      setPrompt(data.prompt);
      setAllPrompts(data.all_prompts || []);
      setTiming(data.timing);
      setPartLabel(data.part_label);
      setPartResults([]);
      setCurrentPartResult(null);
      setScorecard(null);

      // Auto-start prep or recording
      if (data.timing.prep > 0) {
        setPhase('prep');
        setPrepTimeLeft(data.timing.prep);
        startPrepTimer(data.timing.prep, data.timing.speak);
      } else {
        startRecording(data.timing.speak);
      }
    } catch (e) {
      alert(e.message || 'Failed to start exam');
      setPhase('select');
    }
  };

  // ─── Prep Timer ────────────────────────────────────────────────────────
  const startPrepTimer = (prepSecs, speakSecs) => {
    setPhase('prep');
    setPrepTimeLeft(prepSecs);
    prepTimerRef.current = setInterval(() => {
      setPrepTimeLeft(t => {
        if (t <= 1) {
          clearInterval(prepTimerRef.current);
          startRecording(speakSecs);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  // ─── Recording ─────────────────────────────────────────────────────────
  const startRecording = async (speakSecs) => {
    setPhase('recording');
    setSpeakTimeLeft(speakSecs);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      recorder.ondataavailable = e => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
      recorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        clearInterval(speakTimerRef.current);
        submitPart(new Blob(audioChunksRef.current, { type: mimeType }));
      };
      recorder.start(200);
      mediaRecorderRef.current = recorder;
      speakTimerRef.current = setInterval(() => {
        setSpeakTimeLeft(t => {
          if (t <= 1) { clearInterval(speakTimerRef.current); recorder.stop(); return 0; }
          return t - 1;
        });
      }, 1000);
    } catch {
      alert('Microphone access denied.');
      setPhase('select');
    }
  };

  const stopRecordingEarly = () => {
    if (mediaRecorderRef.current?.state !== 'inactive') {
      clearInterval(speakTimerRef.current);
      mediaRecorderRef.current.stop();
    }
  };

  // ─── Submit Part ───────────────────────────────────────────────────────
  const submitPart = async (blob) => {
    setPhase('evaluating-part');
    const activeSessionId = sessionIdRef.current || sessionId;
    const activePart = currentPartRef.current || currentPart;
    const activePrompt = promptRef.current || prompt;
    const activePartLabel = partLabelRef.current || partLabel;
    try {
      const data = await api.submitExamPart(activeSessionId, blob, activePart, activePrompt);
      const result = { ...data, part: activePart, partLabel: activePartLabel };
      setCurrentPartResult(result);
      setPartResults(prev => [...prev, result]);
      setPhase('part-result');
    } catch (e) {
      alert(e.message || 'Evaluation failed');
      setPhase('select');
    }
  };

  // ─── Continue to Next Part ─────────────────────────────────────────────
  const continueToNextPart = () => {
    if (currentPartResult?.is_last_part) {
      finalizeExam();
      return;
    }
    const r = currentPartResult;
    currentPartRef.current = r.next_part;
    promptRef.current = r.next_prompt;
    partLabelRef.current = r.next_part_label;
    setCurrentPart(r.next_part);
    setCurrentPartIndex(r.current_part_index);
    setPrompt(r.next_prompt);
    setAllPrompts(r.next_all_prompts || []);
    setTiming(r.next_timing);
    setPartLabel(r.next_part_label);
    setCurrentPartResult(null);

    if (r.next_timing.prep > 0) {
      startPrepTimer(r.next_timing.prep, r.next_timing.speak);
    } else {
      startRecording(r.next_timing.speak);
    }
  };

  // ─── Finalize Exam ─────────────────────────────────────────────────────
  const finalizeExam = async () => {
    setPhase('finalizing');
    const activeSessionId = sessionIdRef.current || sessionId;
    try {
      const data = await api.completeExam(activeSessionId);
      setScorecard(data);
      setPhase('scorecard');
      loadHistory();
    } catch (e) {
      alert(e.message || 'Failed to finalize exam');
      setPhase('select');
    }
  };

  // ─── View Past Scorecard ───────────────────────────────────────────────
  const viewPastScorecard = async (sid) => {
    try {
      const data = await api.getExamScorecard(sid);
      // Rebuild cefr for the scorecard view
      setScorecard({
        ...data,
        top_strengths: data.top_strengths || [],
        top_weaknesses: data.top_weaknesses || [],
        xp_earned: 0,
      });
      setTestType(data.test_type);
      setPhase('scorecard');
    } catch (e) {
      alert(e.message || 'Failed to load scorecard');
    }
  };

  // ─── Helpers ───────────────────────────────────────────────────────────
  const cfg = EXAM_CONFIG[testType];
  const formatTime = s => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  const getScoreColor = (score, max) => {
    const pct = score / max;
    return pct >= 0.78 ? '#10b981' : pct >= 0.55 ? '#3b82f6' : pct >= 0.33 ? '#f59e0b' : '#ef4444';
  };

  // ─── Radar Chart SVG (CSS-only approach with SVG polygon) ──────────────
  const renderRadarChart = (scores, max) => {
    const keys = ['fluency', 'lexical', 'grammar', 'pronunciation'];
    const labels = cfg.criteria;
    const cx = 120, cy = 120, r = 90;
    const angles = keys.map((_, i) => (Math.PI * 2 * i / keys.length) - Math.PI / 2);

    // Background grid rings
    const rings = [0.25, 0.5, 0.75, 1.0];
    const gridLines = rings.map(ring => {
      const points = angles.map(a => `${cx + r * ring * Math.cos(a)},${cy + r * ring * Math.sin(a)}`).join(' ');
      return <polygon key={ring} points={points} fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="1" />;
    });

    // Axis lines
    const axisLines = angles.map((a, i) => (
      <line key={i} x1={cx} y1={cy} x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)} stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
    ));

    // Data polygon
    const dataPoints = keys.map((key, i) => {
      const val = (scores[key] || 0) / max;
      return `${cx + r * val * Math.cos(angles[i])},${cy + r * val * Math.sin(angles[i])}`;
    }).join(' ');

    // Data dots
    const dataDots = keys.map((key, i) => {
      const val = (scores[key] || 0) / max;
      const x = cx + r * val * Math.cos(angles[i]);
      const y = cy + r * val * Math.sin(angles[i]);
      return <circle key={i} cx={x} cy={y} r="4" fill="#8b5cf6" stroke="#a78bfa" strokeWidth="2" />;
    });

    // Labels
    const labelElements = labels.map((label, i) => {
      const lx = cx + (r + 28) * Math.cos(angles[i]);
      const ly = cy + (r + 28) * Math.sin(angles[i]);
      return (
        <text key={i} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="var(--text-secondary)" fontSize="10" fontWeight="500">
          {label.split(' ')[0]}
        </text>
      );
    });

    return (
      <svg viewBox="0 0 240 240" className="me-radar-svg">
        {gridLines}
        {axisLines}
        <polygon points={dataPoints} fill="rgba(139,92,246,0.2)" stroke="#8b5cf6" strokeWidth="2" className="me-radar-polygon" />
        {dataDots}
        {labelElements}
      </svg>
    );
  };

  // ─── Circular Score Ring ───────────────────────────────────────────────
  const renderScoreRing = (score, max, size = 160) => {
    const pct = Math.min(score / max, 1);
    const r = (size - 16) / 2;
    const circumference = 2 * Math.PI * r;
    const offset = circumference * (1 - pct);
    const color = getScoreColor(score, max);

    return (
      <div className="me-score-ring-wrapper" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="me-score-ring-svg">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth="8" />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none"
            stroke={color} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
            className="me-score-ring-fill"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <div className="me-score-ring-text">
          <div className="me-score-ring-value" style={{ color }}>{score}</div>
          <div className="me-score-ring-max">/ {max}</div>
        </div>
      </div>
    );
  };

  // ─── Progress Steps ────────────────────────────────────────────────────
  const renderProgress = () => {
    const completedIdx = partResults.length;
    return (
      <div className="me-progress-steps">
        {partsOverview.map((p, i) => {
          const done = i < completedIdx;
          const active = i === completedIdx && phase !== 'scorecard' && phase !== 'finalizing';
          return (
            <div key={i} className={`me-step${done ? ' done' : ''}${active ? ' active' : ''}`}>
              <div className="me-step-dot">{done ? '✓' : i + 1}</div>
              <div className="me-step-label">{p.label?.split('—')[0]?.trim() || p.id}</div>
            </div>
          );
        })}
      </div>
    );
  };

  // ═══════════════════════════════════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════════════════════════════════
  return (
    <div className="me-layout">
      {/* Header */}
      <header className="me-header">
        <button className="me-back-btn" onClick={() => navigate('/tests')}>← Back to Tests</button>
        <div className="me-header-mid">
          <span className="me-header-icon">🎓</span>
          <h1>Mock Speaking Exam</h1>
        </div>
        <div className="me-tab-pills">
          <button className={`me-pill${phase !== 'history' ? ' active' : ''}`} onClick={() => setPhase('select')}>Take Exam</button>
          <button className={`me-pill${phase === 'history' ? ' active' : ''}`} onClick={() => setPhase('history')}>Past Exams</button>
        </div>
      </header>

      <div className="me-content">
        {/* ─── HISTORY TAB ──────────────────────────────────────────── */}
        {phase === 'history' && (
          <div className="me-history">
            <h2>Your Exam History</h2>
            {examHistory.length === 0 && <div className="me-empty">No exams taken yet. Complete your first full mock exam to see results here!</div>}
            <div className="me-history-list">
              {examHistory.map(s => (
                <button key={s.id} className="me-history-card" onClick={() => viewPastScorecard(s.id)}>
                  <div className="me-hist-type">{s.test_type.toUpperCase()}</div>
                  <div className="me-hist-score" style={{ color: getScoreColor(s.overall_band_score || 0, s.test_type === 'ielts' ? 9 : 30) }}>
                    {s.overall_band_score || '—'}
                  </div>
                  {s.cefr_level && (
                    <div className="me-hist-cefr" style={{ background: `${CEFR_COLORS[s.cefr_level]}20`, color: CEFR_COLORS[s.cefr_level], borderColor: `${CEFR_COLORS[s.cefr_level]}40` }}>
                      {CEFR_EMOJIS[s.cefr_level]} {s.cefr_level}
                    </div>
                  )}
                  <div className="me-hist-status">{s.status === 'completed' ? '✅ Completed' : '⏳ In Progress'}</div>
                  <div className="me-hist-date">{new Date(s.created_at).toLocaleDateString()}</div>
                  <div className="me-hist-arrow">→</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ─── EXAM SELECTION ───────────────────────────────────────── */}
        {phase === 'select' && (
          <div className="me-select">
            <div className="me-select-hero">
              <div className="me-select-icon">🎓</div>
              <h2>Full Mock Speaking Exam</h2>
              <p>Complete all parts of the exam to receive your CEFR level diagnostic scorecard with personalized study plan.</p>
            </div>

            <div className="me-type-selector">
              {Object.entries(EXAM_CONFIG).map(([type, c]) => (
                <button
                  key={type}
                  className={`me-type-btn${testType === type ? ' active' : ''}`}
                  onClick={() => setTestType(type)}
                  style={testType === type ? { borderColor: c.color, background: `${c.color}15` } : {}}
                >
                  <span className="me-type-icon">{c.icon}</span>
                  <div>
                    <div className="me-type-name">{c.label}</div>
                    <div className="me-type-scale">Scale: {c.scale.min}–{c.scale.max}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="me-exam-overview">
              <h3>Exam Structure</h3>
              <div className="me-overview-parts">
                {(testType === 'ielts' ? [
                  { label: 'Part 1', sub: 'Personal Introduction', time: '~1.5 min', icon: '👤' },
                  { label: 'Part 2', sub: 'Long Turn (1 min prep)', time: '~3 min', icon: '🎤' },
                  { label: 'Part 3', sub: 'Two-way Discussion', time: '~1.5 min', icon: '💬' },
                ] : [
                  { label: 'Task 1', sub: 'Independent Speaking', time: '~1 min', icon: '💡' },
                  { label: 'Task 2', sub: 'Integrated Task', time: '~1.25 min', icon: '📖' },
                ]).map((p, i) => (
                  <div key={i} className="me-overview-part">
                    <div className="me-overview-num">{p.icon}</div>
                    <div>
                      <div className="me-overview-label">{p.label}</div>
                      <div className="me-overview-sub">{p.sub}</div>
                    </div>
                    <div className="me-overview-time">{p.time}</div>
                  </div>
                ))}
              </div>
            </div>

            <button className="me-start-btn" onClick={startExam} id="start-mock-exam-btn">
              <span>🎙️</span> Start Full {testType.toUpperCase()} Mock Exam
            </button>
          </div>
        )}

        {/* ─── STARTING ─────────────────────────────────────────────── */}
        {phase === 'starting' && (
          <div className="me-phase-card">
            <div className="me-spinner" />
            <div className="me-phase-title">Preparing your exam...</div>
            <p className="me-phase-sub">Setting up questions and recording environment.</p>
          </div>
        )}

        {/* ─── EXAM FLOW (prep / recording / evaluating / part-result) */}
        {['prep', 'recording', 'evaluating-part', 'part-result'].includes(phase) && (
          <div className="me-exam-flow">
            {renderProgress()}

            <div className="me-question-panel">
              <div className="me-panel-badge">{partLabel}</div>
              <div className="me-prompt-text">{prompt}</div>
              {phase === 'prep' && allPrompts.length > 1 && (
                <div className="me-prompt-alts">
                  {allPrompts.filter(p => p !== prompt).map((p, i) => (
                    <button key={i} className="me-alt-prompt" onClick={() => { promptRef.current = p; setPrompt(p); }}>{p.substring(0, 80)}...</button>
                  ))}
                </div>
              )}
            </div>

            {/* Prep Phase */}
            {phase === 'prep' && (
              <div className="me-phase-card me-phase-prep">
                <div className="me-phase-title">📖 Preparation Time</div>
                <div className="me-big-timer" style={{ color: '#f59e0b' }}>{formatTime(prepTimeLeft)}</div>
                <p className="me-phase-sub">Read the question and organize your thoughts. Recording starts automatically.</p>
              </div>
            )}

            {/* Recording Phase */}
            {phase === 'recording' && (
              <div className="me-phase-card me-phase-record">
                <div className="me-phase-title">🎙️ Recording...</div>
                <div className="me-big-timer" style={{ color: '#ef4444' }}>{formatTime(speakTimeLeft)}</div>
                <div className="me-record-pulse-row">
                  {[...Array(7)].map((_, i) => <div key={i} className="me-bar-wave" style={{ '--i': i }} />)}
                </div>
                <button className="me-stop-btn" onClick={stopRecordingEarly}>⏹ Stop Early</button>
              </div>
            )}

            {/* Evaluating Part */}
            {phase === 'evaluating-part' && (
              <div className="me-phase-card">
                <div className="me-spinner" />
                <div className="me-phase-title">Evaluating {partLabel}...</div>
                <p className="me-phase-sub">Our AI examiner is scoring your response. This takes 10-20 seconds.</p>
              </div>
            )}

            {/* Part Result (Mini-scorecard before continuing) */}
            {phase === 'part-result' && currentPartResult && (
              <div className="me-part-result">
                <div className="me-part-result-header">
                  <h3>✅ {currentPartResult.partLabel || currentPartResult.part.toUpperCase()} — Complete!</h3>
                  <div className="me-part-mini-score" style={{ color: getScoreColor(currentPartResult.band_score, cfg.scale.max) }}>
                    {currentPartResult.band_score} <span>/ {cfg.scale.max}</span>
                  </div>
                </div>

                <div className="me-part-criteria-row">
                  {['fluency', 'lexical', 'grammar', 'pronunciation'].map((key, i) => (
                    <div key={key} className="me-part-crit">
                      <div className="me-part-crit-label">{cfg.criteria[i]?.split(' ')[0]}</div>
                      <div className="me-part-crit-score" style={{ color: getScoreColor(currentPartResult[key], cfg.scale.max) }}>{currentPartResult[key]}</div>
                    </div>
                  ))}
                </div>

                {currentPartResult.overall_feedback && (
                  <div className="me-part-feedback">{currentPartResult.overall_feedback}</div>
                )}

                <button className="me-continue-btn" onClick={continueToNextPart}>
                  {currentPartResult.is_last_part ? '📊 View Diagnostic Scorecard' : `➡️ Continue to ${currentPartResult.next_part_label || 'Next Part'}`}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ─── FINALIZING ───────────────────────────────────────────── */}
        {phase === 'finalizing' && (
          <div className="me-phase-card me-finalizing">
            <div className="me-finalizing-anim">
              <div className="me-orbit-ring">
                <div className="me-orbit-dot" style={{ '--delay': '0s' }} />
                <div className="me-orbit-dot" style={{ '--delay': '0.4s' }} />
                <div className="me-orbit-dot" style={{ '--delay': '0.8s' }} />
              </div>
              <div className="me-finalizing-icon">🎓</div>
            </div>
            <div className="me-phase-title">Generating Your Diagnostic Scorecard</div>
            <p className="me-phase-sub">Analyzing all parts, computing CEFR level, and building your personalized study plan...</p>
          </div>
        )}

        {/* ─── SCORECARD ────────────────────────────────────────────── */}
        {phase === 'scorecard' && scorecard && (
          <div className="me-scorecard">
            {/* CEFR Badge + Overall Score */}
            <div className="me-scorecard-hero">
              <div className="me-cefr-badge" style={{ '--cefr-color': CEFR_COLORS[scorecard.cefr?.level] || '#3b82f6' }}>
                <div className="me-cefr-emoji">{CEFR_EMOJIS[scorecard.cefr?.level] || '⭐'}</div>
                <div className="me-cefr-level">{scorecard.cefr?.level}</div>
                <div className="me-cefr-label">{scorecard.cefr?.label}</div>
              </div>

              <div className="me-scorecard-center">
                {renderScoreRing(scorecard.overall_band_score, cfg.scale.max)}
                <div className="me-score-label">Overall {cfg.scale.label}</div>
              </div>

              <div className="me-cefr-desc-card">
                <div className="me-cefr-desc-title">Your CEFR Level</div>
                <p>{scorecard.cefr?.description}</p>
              </div>
            </div>

            {/* Radar Chart + Averages */}
            <div className="me-scorecard-analysis">
              <div className="me-radar-card">
                <h3>Skills Radar</h3>
                {renderRadarChart({
                  fluency: scorecard.fluency_avg,
                  lexical: scorecard.lexical_avg,
                  grammar: scorecard.grammar_avg,
                  pronunciation: scorecard.pronunciation_avg,
                }, cfg.scale.max)}
              </div>

              <div className="me-averages-card">
                <h3>Criteria Averages</h3>
                {['fluency_avg', 'lexical_avg', 'grammar_avg', 'pronunciation_avg'].map((key, i) => {
                  const val = scorecard[key] || 0;
                  return (
                    <div key={key} className="me-avg-row">
                      <div className="me-avg-label">{cfg.criteria[i]}</div>
                      <div className="me-avg-bar-wrap">
                        <div className="me-avg-bar" style={{ width: `${(val / cfg.scale.max) * 100}%`, background: getScoreColor(val, cfg.scale.max) }} />
                      </div>
                      <div className="me-avg-val" style={{ color: getScoreColor(val, cfg.scale.max) }}>{val}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Per-Part Breakdown */}
            {scorecard.part_results?.length > 0 && (
              <div className="me-parts-breakdown">
                <h3>Per-Part Breakdown</h3>
                <div className="me-parts-grid">
                  {scorecard.part_results.map((pr, i) => (
                    <div key={i} className="me-part-card">
                      <div className="me-part-card-header">
                        <span className="me-part-card-name">{pr.part.toUpperCase()}</span>
                        <span className="me-part-card-score" style={{ color: getScoreColor(pr.band_score, cfg.scale.max) }}>{pr.band_score}</span>
                      </div>
                      <div className="me-part-card-bars">
                        {['fluency', 'lexical', 'grammar', 'pronunciation'].map(key => (
                          <div key={key} className="me-part-bar-row">
                            <span className="me-part-bar-label">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                            <div className="me-part-bar-track"><div className="me-part-bar-fill" style={{ width: `${(pr[key] / cfg.scale.max) * 100}%`, background: getScoreColor(pr[key], cfg.scale.max) }} /></div>
                            <span className="me-part-bar-val">{pr[key]}</span>
                          </div>
                        ))}
                      </div>
                      {pr.prompt_used && <div className="me-part-card-prompt">"{pr.prompt_used.substring(0, 100)}..."</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Strengths & Weaknesses */}
            <div className="me-sw-grid">
              {scorecard.top_strengths?.length > 0 && (
                <div className="me-sw-card me-strengths">
                  <h3>✅ Strengths</h3>
                  <ul>{scorecard.top_strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
              )}
              {scorecard.top_weaknesses?.length > 0 && (
                <div className="me-sw-card me-weaknesses">
                  <h3>📈 Areas to Improve</h3>
                  <ul>{scorecard.top_weaknesses.map((w, i) => <li key={i}>{w}</li>)}</ul>
                </div>
              )}
            </div>

            {/* Aggregated Feedback */}
            {scorecard.aggregated_feedback && (
              <div className="me-feedback-card">
                <h3>💬 Examiner Assessment</h3>
                <p>{scorecard.aggregated_feedback}</p>
              </div>
            )}

            {/* Study Plan */}
            {scorecard.study_plan?.length > 0 && (
              <div className="me-study-plan">
                <h3>📚 Your 2-Week Study Plan</h3>
                {scorecard.next_target_band && (
                  <div className="me-target-badge">
                    🎯 Next Target: {scorecard.next_target_band} ({scorecard.next_target_cefr})
                  </div>
                )}
                <div className="me-plan-weeks">
                  {scorecard.study_plan.map((week, wi) => (
                    <div key={wi} className="me-plan-week">
                      <div className="me-plan-week-header">
                        <span className="me-plan-week-num">Week {week.week}</span>
                        <span className="me-plan-week-focus">{week.focus}</span>
                      </div>
                      <ul className="me-plan-activities">
                        {(week.activities || []).map((act, ai) => (
                          <li key={ai}>
                            <input type="checkbox" id={`plan-${wi}-${ai}`} className="me-plan-check" />
                            <label htmlFor={`plan-${wi}-${ai}`}>{act}</label>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Score Trend (if history exists) */}
            {examHistory.filter(e => e.status === 'completed' && e.test_type === testType).length >= 2 && (
              <div className="me-trend-card">
                <h3>📈 Score Trend</h3>
                <div className="me-trend-chart">
                  {examHistory
                    .filter(e => e.status === 'completed' && e.test_type === testType)
                    .reverse()
                    .slice(-8)
                    .map((e, i, arr) => {
                      const max = cfg.scale.max;
                      const pct = ((e.overall_band_score || 0) / max) * 100;
                      return (
                        <div key={i} className="me-trend-bar-col">
                          <div className="me-trend-val">{e.overall_band_score}</div>
                          <div className="me-trend-bar" style={{ height: `${pct}%`, background: getScoreColor(e.overall_band_score || 0, max) }} />
                          <div className="me-trend-date">{new Date(e.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* XP + Actions */}
            <div className="me-scorecard-actions">
              {scorecard.xp_earned > 0 && <div className="me-xp-earned">+{scorecard.xp_earned} XP earned! 🎉</div>}
              <button className="me-retake-btn" onClick={() => { setPhase('select'); setScorecard(null); setPartResults([]); }}>🔄 Take Another Exam</button>
              <button className="me-back-tests-btn" onClick={() => navigate('/tests')}>📝 Practice Individual Parts</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
