"use client";

import { useEffect, useState, useRef } from "react";
import { generateAvatar, getAvatarStatus } from "@/lib/avatar";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const ORB_THEMES: Record<string, [string, string, string, string, string]> = {
  amber:   ["#fef3c7","#fbbf24","#f59e0b","#b45309","#451a03"],
  purple:  ["#e0e7ff","#818cf8","#6366f1","#4338ca","#1e1b4b"],
  emerald: ["#d1fae5","#34d399","#10b981","#065f46","#022c22"],
  rose:    ["#ffe4e6","#fb7185","#f43f5e","#9f1239","#4c0519"],
  cyan:    ["#cffafe","#22d3ee","#06b6d4","#0e7490","#083344"],
  silver:  ["#f8fafc","#cbd5e1","#94a3b8","#475569","#1e293b"],
};

// Shared blob/ring shape builder — polar harmonics + quadratic bezier smoothing
function buildOrbShape(baseR: number, harmAmp: number, t: number, N = 64): string {
  const cx = 100, cy = 100;
  const harmonics = [
    { n: 6, a: 11 + harmAmp * 18, s:  0.16, p: 0.0 },
    { n: 4, a:  5 + harmAmp * 10, s: -0.10, p: 1.1 },
    { n: 8, a:  3 + harmAmp *  7, s:  0.22, p: 2.3 },
    { n: 3, a:  4 + harmAmp *  8, s: -0.07, p: 0.5 },
    { n: 5, a:  2 + harmAmp *  5, s:  0.14, p: 1.7 },
  ];

  const pts: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const angle = (i / N) * Math.PI * 2;
    let r = baseR;
    for (const h of harmonics) r += h.a * Math.sin(h.n * angle + h.s * t + h.p);
    r = Math.max(baseR * 0.3, r);
    pts.push([
      cx + r * Math.cos(angle - Math.PI / 2),
      cy + r * Math.sin(angle - Math.PI / 2),
    ]);
  }

  const mid = (a: [number, number], b: [number, number]): [number, number] =>
    [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

  const s = mid(pts[N - 1], pts[0]);
  let d = `M ${s[0].toFixed(1)} ${s[1].toFixed(1)}`;
  for (let i = 0; i < N; i++) {
    const m = mid(pts[i], pts[(i + 1) % N]);
    d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return d + " Z";
}

async function fetchTTSAudio(text: string): Promise<string> {
  const res = await fetch(`${API_BASE_URL}/api/tts/speak`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error("TTS failed");
  return URL.createObjectURL(await res.blob());
}

function pollAvatarReady(jobId: string): Promise<string | null> {
  return new Promise((resolve) => {
    const check = async () => {
      try {
        const r = await getAvatarStatus(jobId);
        if (r.status === "done" && r.video_url) resolve(r.video_url);
        else if (r.status === "error") resolve(null);
        else setTimeout(check, 2000);
      } catch { resolve(null); }
    };
    check();
  });
}

const MAX_RINGS   = 4;
const RING_DURATION = 2400; // ms each ring lives

interface RingState { startTime: number; }

interface AvatarPlayerProps {
  questionText: string;
  orbTheme?: string;
}

export default function AvatarPlayer({ questionText, orbTheme = "amber" }: AvatarPlayerProps) {
  const [videoUrl, setVideoUrl]     = useState<string | null>(null);
  const [isLoading, setIsLoading]   = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isIdle, setIsIdle]         = useState(true);

  const audioRef        = useRef<HTMLAudioElement | null>(null);
  const audioBlobRef    = useRef<string | null>(null);
  const lastQuestionRef = useRef<string>("");

  // Blob + ring refs
  const orbPathRef      = useRef<SVGPathElement | null>(null);
  const ringPathRefs    = useRef<(SVGPathElement | null)[]>(Array(MAX_RINGS).fill(null));
  const ampRef          = useRef<number>(0);
  const blobRafRef      = useRef<number | null>(null);
  const ringsRef        = useRef<RingState[]>([]);
  const lastSpawnRef    = useRef<number>(0);

  // Audio sync refs
  const audioCtxRef  = useRef<AudioContext | null>(null);
  const analyserRef  = useRef<AnalyserNode | null>(null);
  const audioRafRef  = useRef<number | null>(null);

  // ── Continuous blob + deformed ring animation ─────────────────
  const startBlobAnimation = () => {
    const tick = () => {
      const t   = Date.now() / 1000;
      const now = Date.now();
      const amp = ampRef.current;

      // Update blob shape
      if (orbPathRef.current) {
        orbPathRef.current.setAttribute("d",
          buildOrbShape(66 + amp * 10, amp, t, 64)
        );
      }

      // Spawn new deformed rings
      const spawnInterval = amp > 0.05 ? 600 - amp * 250 : 1100;
      if (now - lastSpawnRef.current > spawnInterval && ringsRef.current.length < MAX_RINGS) {
        ringsRef.current.push({ startTime: now });
        lastSpawnRef.current = now;
      }

      // Expire old rings
      ringsRef.current = ringsRef.current.filter(r => now - r.startTime < RING_DURATION);

      // Render rings
      for (let i = 0; i < MAX_RINGS; i++) {
        const el   = ringPathRefs.current[i];
        const ring = ringsRef.current[i];
        if (!el) continue;
        if (!ring) { el.setAttribute("opacity", "0"); continue; }

        const age      = (now - ring.startTime) / RING_DURATION; // 0→1
        const ringBaseR = 68 + amp * 10 + age * 110;             // expand outward
        const ringHAmp  = 0.35 * (1 - age * 0.6);               // deform fades as ring expands
        const opacity   = (1 - age) * 0.55;

        el.setAttribute("d",       buildOrbShape(ringBaseR, ringHAmp, t, 32));
        el.setAttribute("opacity", opacity.toFixed(3));
      }

      blobRafRef.current = requestAnimationFrame(tick);
    };
    tick();
  };

  const stopBlobAnimation = () => {
    if (blobRafRef.current) { cancelAnimationFrame(blobRafRef.current); blobRafRef.current = null; }
  };

  // ── Audio amplitude reader ─────────────────────────────────────
  const startAudioSync = (audio: HTMLAudioElement) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx      = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize              = 512;
      analyser.smoothingTimeConstant = 0.78;
      ctx.createMediaElementSource(audio).connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(data);
        const slice = data.slice(2, 24);
        ampRef.current = Math.min(slice.reduce((a, b) => a + b, 0) / slice.length / 85, 1);
        audioRafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch { /* no audio API */ }
  };

  const stopAudioSync = () => {
    if (audioRafRef.current) { cancelAnimationFrame(audioRafRef.current); audioRafRef.current = null; }
    ampRef.current = 0;
    if (audioCtxRef.current) { audioCtxRef.current.close(); audioCtxRef.current = null; }
    analyserRef.current = null;
  };

  // ─────────────────────────────────────────────────────────────

  useEffect(() => {
    startBlobAnimation();
    return () => {
      stopBlobAnimation();
      stopAudioSync();
      if (audioBlobRef.current) URL.revokeObjectURL(audioBlobRef.current);
    };
  }, []);

  useEffect(() => {
    if (questionText && questionText !== lastQuestionRef.current) {
      lastQuestionRef.current = questionText;
      handleNewQuestion(questionText);
    }
  }, [questionText]);

  const stopCurrentAudio = () => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    stopAudioSync();
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const handleNewQuestion = async (text: string) => {
    stopCurrentAudio();
    setIsLoading(true); setIsIdle(false); setVideoUrl(null);
    try {
      const result = await generateAvatar(text);
      if (result.video_url) { setVideoUrl(result.video_url); setIsLoading(false); return; }
      if (result.job_id) {
        const url = await pollAvatarReady(result.job_id);
        if (url) { setVideoUrl(url); setIsLoading(false); return; }
      }
    } catch { /* D-ID off */ }
    setIsLoading(false);
    await playTTSAudio(text);
  };

  const playTTSAudio = async (text: string) => {
    try {
      const blobUrl = await fetchTTSAudio(text);
      if (audioBlobRef.current) URL.revokeObjectURL(audioBlobRef.current);
      audioBlobRef.current = blobUrl;
      const audio = new Audio(blobUrl);
      audioRef.current = audio;
      audio.onplay  = () => { setIsSpeaking(true);  setIsIdle(false); startAudioSync(audio); };
      audio.onended = () => {
        setIsSpeaking(false); setIsIdle(true); stopAudioSync();
        URL.revokeObjectURL(blobUrl); audioBlobRef.current = null;
      };
      audio.onerror = () => { setIsSpeaking(false); setIsIdle(true); stopAudioSync(); };
      await audio.play(); return;
    } catch (e) { console.warn("Backend TTS unavailable:", e); }

    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.rate = 0.95; utt.pitch = 1.0;
      const preferred = window.speechSynthesis.getVoices().find(v =>
        v.name.includes("Google UK English Female") || v.name.includes("Samantha") || v.lang === "en-GB"
      );
      if (preferred) utt.voice = preferred;
      utt.onstart = () => { setIsSpeaking(true);  setIsIdle(false); };
      utt.onend   = () => { setIsSpeaking(false); setIsIdle(true);  };
      utt.onerror = () => { setIsSpeaking(false); setIsIdle(true);  };
      window.speechSynthesis.speak(utt);
    } else { setIsIdle(true); }
  };

  const colors = ORB_THEMES[orbTheme] ?? ORB_THEMES.amber;
  const gradId = `orbGrad-${orbTheme}`;

  return (
    <div className="avatar-player">
      {isLoading && (
        <div className="avatar-loading">
          <div className="loader-spinner" style={{ width: 32, height: 32 }} />
          <span>Preparing…</span>
        </div>
      )}

      {!isLoading && !videoUrl && (
        <div className="avatar-orb-scene">
          <div className={`voice-orb-wrap ${isSpeaking ? "orb-speaking" : "orb-idle"} orb-theme-${orbTheme}`}>
            <div className="orb-hue-wrap">
              <svg
                width="200" height="200"
                viewBox="0 0 200 200"
                className="orb-svg"
                style={{ overflow: "visible" }}
              >
                <defs>
                  <radialGradient id={gradId} cx="40%" cy="34%" r="62%">
                    <stop offset="0%"   stopColor={colors[0]} />
                    <stop offset="28%"  stopColor={colors[1]} />
                    <stop offset="55%"  stopColor={colors[2]} />
                    <stop offset="78%"  stopColor={colors[3]} />
                    <stop offset="100%" stopColor={colors[4]} />
                  </radialGradient>
                </defs>

                {/* Deformed expanding rings */}
                {Array.from({ length: MAX_RINGS }).map((_, i) => (
                  <path
                    key={i}
                    ref={el => { ringPathRefs.current[i] = el; }}
                    fill="none"
                    stroke={i % 2 === 0 ? colors[1] : colors[2]}
                    strokeWidth={i < 2 ? "1.5" : "1"}
                    opacity="0"
                  />
                ))}

                {/* Blob */}
                <path ref={orbPathRef} fill={`url(#${gradId})`} />
              </svg>
            </div>
          </div>
        </div>
      )}

      {videoUrl && (
        <video key={videoUrl} src={videoUrl} autoPlay playsInline
          className="avatar-video" onEnded={() => setIsIdle(true)} />
      )}
    </div>
  );
}
