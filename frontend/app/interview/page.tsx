"use client";

import { useState } from "react";
import WebcamFeed from "./components/WebcamFeed";
import AudioRecorder from "./components/AudioRecorder";
import AvatarPlayer from "./components/AvatarPlayer";
import Loader from "./components/Loader";
import { IconPlay, IconCheckCircle, IconAlertTriangle, IconBrain, IconActivity, IconMic } from "@/lib/icons";
import { startInterview, submitAnswer, storeEmotionData, endInterview } from "@/lib/api";
import "./styles.css";

export default function InterviewPage() {
  const [sessionId, setSessionId]             = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [isLoading, setIsLoading]             = useState(false);
  const [interviewStatus, setInterviewStatus] = useState<"idle" | "active" | "completed">("idle");
  const [emotionData, setEmotionData]         = useState<any>(null);
  const [questionNumber, setQuestionNumber]   = useState(0);
  const [totalQuestions, setTotalQuestions]   = useState(0);
  const [errorMsg, setErrorMsg]               = useState<string | null>(null);
  const [summary, setSummary]                 = useState<any>(null);
  const [jobRole, setJobRole]                 = useState("General Interview (Any Role)");
  const [difficulty, setDifficulty]           = useState("medium");
  const [webcamOn, setWebcamOn]               = useState(true);
  const [chatOpen, setChatOpen]               = useState(false);
  const [settingsOpen, setSettingsOpen]       = useState(false);
  const [orbTheme, setOrbTheme]               = useState("amber");
  const [transcript, setTranscript]           = useState<Array<{num: number; question: string; answer?: string; isFollowup?: boolean}>>([]);
  const [showIntro, setShowIntro]             = useState(false);

  const INTRO_TEXT = `Welcome to Xylo, the AI Virtual Interview Assistant. I will be conducting your interview today for the selected role. During this session, you will be asked a series of interview questions designed to assess your knowledge, experience, communication skills, and problem-solving ability. Please ensure that your webcam and microphone remain active throughout the interview. Answer each question clearly and as concisely as possible while providing sufficient detail where necessary. There are no right or wrong answers; the goal is to understand your thought process and experience. Your responses will be analysed for content quality, communication effectiveness, and emotional engagement. At the end of the interview, you will receive an automated performance assessment and feedback report. Whenever you are ready, click Begin to start.`;

  const handleStartInterview = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await startInterview({
        job_role: jobRole,
        difficulty: difficulty,
        duration_minutes: 30,
      });
      setSessionId(response.session_id);
      setCurrentQuestion(response.question);
      setQuestionNumber(response.question_number);
      setTotalQuestions(response.total_questions);
      setTranscript([{ num: response.question_number, question: response.question }]);
      setShowIntro(true);
      setInterviewStatus("active");
    } catch {
      setErrorMsg("Failed to start interview. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSubmit = async (answerText: string) => {
    if (!sessionId) return;
    setIsLoading(true);
    setErrorMsg(null);
    setTranscript(prev => {
      const copy = [...prev];
      if (copy.length) copy[copy.length - 1] = { ...copy[copy.length - 1], answer: answerText };
      return copy;
    });
    try {
      const response = await submitAnswer(sessionId, answerText);
      if (response.status === "completed") {
        const s = response.summary;
        // Guard: if ai_assessment came back as a raw JSON string, parse it
        if (s && typeof s.ai_assessment === "string") {
          try { s.ai_assessment = JSON.parse(s.ai_assessment); } catch {}
        }
        // Guard: if the assessment field is a raw/markdown-fenced JSON string, unpack it
        if (s?.ai_assessment && typeof s.ai_assessment === "object") {
          let raw: string = s.ai_assessment.assessment ?? "";
          if (typeof raw === "string") {
            // Strip markdown fences then check for JSON
            const cleaned = raw.replace(/```json/g, "").replace(/```/g, "").trim();
            const jsonStart = cleaned.indexOf("{");
            if (jsonStart !== -1) {
              try {
                const inner = JSON.parse(cleaned.slice(jsonStart, cleaned.lastIndexOf("}") + 1));
                if (inner.assessment) s.ai_assessment.assessment = inner.assessment;
                if (inner.strengths?.length) s.ai_assessment.strengths = inner.strengths;
                if (inner.concerns?.length) s.ai_assessment.concerns = inner.concerns;
                if (inner.recommendation) s.ai_assessment.recommendation = inner.recommendation;
                if (inner.score != null) s.ai_assessment.score = inner.score;
              } catch {}
            }
          }
        }
        setSummary(s);
        setInterviewStatus("completed");
      } else {
        setCurrentQuestion(response.question);
        setQuestionNumber(response.question_number);
        setTranscript(prev => [...prev, { num: response.question_number, question: response.question, isFollowup: response.is_followup }]);
      }
    } catch {
      setErrorMsg("Failed to submit answer. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmotionUpdate = (emotions: any) => {
    setEmotionData(emotions);
    if (sessionId) storeEmotionData(sessionId, emotions);
  };

  const progressDots = Array.from({ length: totalQuestions }, (_, i) => {
    if (i < questionNumber - 1) return "done";
    if (i === questionNumber - 1) return "active";
    return "";
  });

  return (
    <div className="interview-page">
      {/* Header — only on idle/completed screens */}
      {interviewStatus !== "active" && (
        <header className="iw-header">
          <div className="iw-header-brand">
            <span className="iw-header-brand-icon">◈</span>
            Xylo
          </div>
          <div style={{ width: 120 }} />
        </header>
      )}

      {/* Start Screen */}
      {interviewStatus === "idle" && (
        <div className="start-screen">
          <div className="start-card">
            <div className="start-badge">
              <span className="start-badge-dot" />
              Ready when you are
            </div>

            <h1 className="start-title">Your AI Interview</h1>

            <p className="start-desc">
              An adaptive AI interviewer will ask you questions, listen to your
              answers, and track your expressions in real time.
            </p>

            <div className="start-pills">
              <span className="start-pill">
                <IconBrain size={13} /> AI Questions
              </span>
              <span className="start-pill">
                <IconActivity size={13} /> Emotion Tracking
              </span>
              <span className="start-pill">
                <IconMic size={13} /> Speech-to-Text
              </span>
            </div>

            <div className="start-selectors">
              <div className="start-selector-group">
                <label className="start-selector-label">Role</label>
                <select
                  className="start-selector"
                  value={jobRole}
                  onChange={e => setJobRole(e.target.value)}
                >
                  <optgroup label="General">
                    <option>General Interview (Any Role)</option>
                  </optgroup>
                  <optgroup label="Engineering">
                    <option>Software Engineer</option>
                    <option>Frontend Developer</option>
                    <option>Backend Developer</option>
                    <option>Full Stack Developer</option>
                    <option>DevOps Engineer</option>
                    <option>Mobile Developer</option>
                  </optgroup>
                  <optgroup label="AI / Data">
                    <option>AI/ML Engineer</option>
                    <option>Data Scientist</option>
                    <option>Data Analyst</option>
                    <option>NLP Engineer</option>
                    <option>Computer Vision Engineer</option>
                  </optgroup>
                  <optgroup label="Other">
                    <option>Product Manager</option>
                    <option>UX Designer</option>
                    <option>Cybersecurity Analyst</option>
                    <option>Cloud Engineer</option>
                  </optgroup>
                </select>
              </div>

              <div className="start-selector-group">
                <label className="start-selector-label">Stage</label>
                <select
                  className="start-selector"
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value)}
                >
                  <option value="easy">Entry Level / Initial Screen</option>
                  <option value="medium">Mid-Level</option>
                  <option value="hard">Senior / Advanced</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleStartInterview}
              disabled={isLoading}
              className="start-cta"
            >
              <IconPlay size={14} />
              {isLoading ? "Starting…" : "Begin Interview"}
            </button>
          </div>
        </div>
      )}

      {/* Active Interview */}
      {interviewStatus === "active" && (
        <div className="iw-scene">
          {/* Floating progress — hidden during intro */}
          <div className={`scene-progress ${showIntro ? "scene-progress-hidden" : ""}`}>
            <span className="scene-progress-label">Q {questionNumber} / {totalQuestions}</span>
            <div className="iw-progress-dots">
              {progressDots.map((state, i) => (
                <div key={i} className={`iw-progress-dot ${state}`} />
              ))}
            </div>
          </div>

          {/* Webcam pip */}
          <div className={`webcam-pip ${!webcamOn ? "webcam-pip-hidden" : ""}`}>
            <WebcamFeed onEmotionUpdate={handleEmotionUpdate} />
          </div>

          {/* Center orb */}
          <div className="orb-stage">
            <p className="ai-speaker-tag">AI INTERVIEWER (SPEAKER)</p>
            <AvatarPlayer questionText={showIntro ? INTRO_TEXT : currentQuestion} orbTheme={orbTheme} />
          </div>

          {/* Chat transcript slide-up */}
          <div className={`chat-drawer ${chatOpen ? "chat-drawer-open" : ""}`}>
            <div className="chat-drawer-header">
              <span className="chat-drawer-title">Interview Transcript</span>
              <button className="chat-drawer-close" onClick={() => setChatOpen(false)}>✕</button>
            </div>
            <div className="chat-drawer-body">
              {transcript.length === 0 && (
                <p className="chat-drawer-empty">No questions yet.</p>
              )}
              {transcript.map((entry, i) => (
                <div key={i} className="chat-entry">
                  <div className="chat-entry-q">
                    <span className="chat-entry-num">{entry.isFollowup ? "↳" : `Q${entry.num}`}</span>
                    <span>{entry.question}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Settings panel */}
          {settingsOpen && (
            <div className="settings-panel">
              <p className="settings-title">Orb Colour</p>
              <div className="orb-swatches">
                {[
                  { id: "amber",   color: "#f59e0b", label: "Amber"   },
                  { id: "purple",  color: "#6366f1", label: "Purple"  },
                  { id: "emerald", color: "#10b981", label: "Emerald" },
                  { id: "rose",    color: "#f43f5e", label: "Rose"    },
                  { id: "cyan",    color: "#06b6d4", label: "Cyan"    },
                  { id: "silver",  color: "#94a3b8", label: "Silver"  },
                ].map(s => (
                  <button
                    key={s.id}
                    className={`orb-swatch ${orbTheme === s.id ? "orb-swatch-active" : ""}`}
                    style={{ background: s.color }}
                    title={s.label}
                    onClick={() => { setOrbTheme(s.id); setSettingsOpen(false); }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Bottom — questions + controls */}
          <div className="scene-bottom">
            {showIntro ? (
              <div className="intro-panel">
                <div className="intro-panel-body">
                  <p><strong>Welcome to Xylo</strong> — AI Virtual Interview Assistant.</p>
                  <p>I will be conducting your interview today for the selected role. You will be asked a series of questions to assess your knowledge, experience, communication skills, and problem-solving ability.</p>
                  <p>Please keep your <strong>webcam and microphone active</strong> throughout. Answer clearly and concisely. There are no right or wrong answers — the goal is to understand your thought process.</p>
                  <p>Your responses will be analysed for content quality, communication effectiveness, and emotional engagement. At the end you will receive a performance assessment and feedback report.</p>
                  <p className="intro-ready-line">Whenever you are ready — click <strong>Begin</strong> to start.</p>
                </div>
                <button className="intro-begin-btn" onClick={() => setShowIntro(false)}>
                  Begin Interview →
                </button>
              </div>
            ) : (
              <div className="questions-panel">
                <span className="q-kw">QUESTIONS:</span>
                <span className="q-body">{questionNumber}. {currentQuestion}</span>
              </div>
            )}

            <div className="ctrl-bar">
              {!showIntro && <AudioRecorder onTranscriptionComplete={handleAnswerSubmit} disabled={isLoading} mode="inline" showHint={questionNumber === 1} />}

              {/* Camera toggle */}
              <button
                className={`ctrl-icon-btn ${!webcamOn ? "ctrl-btn-off" : ""}`}
                title={webcamOn ? "Turn off camera" : "Turn on camera"}
                onClick={() => setWebcamOn(v => !v)}
              >
                {webcamOn ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="1" y1="1" x2="23" y2="23"/><path d="M15 13v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 1.18-1.82M8 5h7a2 2 0 0 1 2 2v3.34l4-3V19"/>
                  </svg>
                )}
              </button>

              {/* Chat / transcript */}
              <button
                className={`ctrl-icon-btn ${chatOpen ? "ctrl-btn-active" : ""}`}
                title="Transcript"
                onClick={() => { setChatOpen(v => !v); setSettingsOpen(false); }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </button>

              {/* Settings / orb colour */}
              <button
                className={`ctrl-icon-btn ${settingsOpen ? "ctrl-btn-active" : ""}`}
                title="Settings"
                onClick={() => { setSettingsOpen(v => !v); setChatOpen(false); }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                </svg>
              </button>

              {/* End call */}
              <button
                className="ctrl-icon-btn ctrl-end-btn"
                title="End Interview"
                onClick={() => {
                  // Tell the backend so the session is saved before we reset.
                  if (sessionId) endInterview(sessionId).catch(() => {});
                  setInterviewStatus("idle");
                  setSessionId(null);
                  setCurrentQuestion("");
                  setQuestionNumber(0);
                  setTotalQuestions(0);
                  setEmotionData(null);
                  setChatOpen(false);
                  setSettingsOpen(false);
                  setShowIntro(false);
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.32.57 3.58.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.58.11.35.03.74-.24 1.02L6.6 10.8z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Completed */}
      {interviewStatus === "completed" && (
        <div className="completion-screen">
          <div className="completion-card">
            <div className="completion-icon">
              <IconCheckCircle size={48} />
            </div>
            <h2 className="completion-title">Interview Complete</h2>

            {summary?.ai_assessment && (
              <div className="feedback-wrap">
                {/* Score */}
                <div className="feedback-score-row">
                  <span className="feedback-score-label">Overall Score</span>
                  <span className="feedback-score-value">
                    {summary.ai_assessment.score ?? "—"}<span className="feedback-score-max">/100</span>
                  </span>
                </div>

                {/* Recommendation badge */}
                {summary.ai_assessment.recommendation && (
                  <div className={`feedback-recommendation feedback-rec-${(summary.ai_assessment.recommendation as string).toLowerCase().replace(/\s+/g, "-")}`}>
                    {summary.ai_assessment.recommendation}
                  </div>
                )}

                {/* Assessment */}
                {summary.ai_assessment.assessment && (
                  <p className="feedback-assessment">{summary.ai_assessment.assessment}</p>
                )}

                {/* Strengths & Concerns */}
                <div className="feedback-cols">
                  {summary.ai_assessment.strengths?.length > 0 && (
                    <div className="feedback-col">
                      <span className="feedback-col-heading feedback-col-green">Strengths</span>
                      <ul className="feedback-list">
                        {summary.ai_assessment.strengths.map((s: string, i: number) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {summary.ai_assessment.concerns?.length > 0 && (
                    <div className="feedback-col">
                      <span className="feedback-col-heading feedback-col-amber">Areas to Improve</span>
                      <ul className="feedback-list">
                        {summary.ai_assessment.concerns.map((c: string, i: number) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Emotion summary */}
                {summary.emotion_analysis?.most_common_emotion && (
                  <p className="feedback-emotion">
                    Dominant emotion during interview: <strong>{summary.emotion_analysis.most_common_emotion}</strong>
                  </p>
                )}
              </div>
            )}

            <button
              className="completion-back"
              onClick={() => {
                setInterviewStatus("idle");
                setSessionId(null);
                setCurrentQuestion("");
                setQuestionNumber(0);
                setTotalQuestions(0);
                setEmotionData(null);
                setSummary(null);
              }}
            >
              ← Start a new interview
            </button>
          </div>
        </div>
      )}

      {isLoading && <Loader />}

      {errorMsg && (
        <div className="error-toast" onClick={() => setErrorMsg(null)}>
          <IconAlertTriangle size={15} />
          {errorMsg}
        </div>
      )}
    </div>
  );
}
