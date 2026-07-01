import Link from "next/link";
import {
  IconBrain,
  IconActivity,
  IconMic,
  IconCamera,
  IconCheckCircle,
} from "@/lib/icons";
import ScrollReveal from "./components/ScrollReveal";

export default function HomePage() {
  return (
    <div className="landing">
      <ScrollReveal />
      <div className="landing-bg" aria-hidden="true">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
        <div className="bg-grid" />
      </div>

      <div className="hero-bg" aria-hidden="true" />

      <header className="landing-nav">
        <Link href="/" className="nav-logo" aria-label="Xylo home">
          <span className="nav-logo-icon">◈</span>
          <span>Xylo</span>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#tech">Technology</a>
        </nav>

        <Link href="/interview" className="nav-cta">
          Start Interview
        </Link>
      </header>

      <main>
        <section className="landing-hero">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            AI-Powered Interview Platform
          </div>

          <h1 className="hero-title">
            Practice interviews with
            <br />
            <span className="gradient-text">a coach that adapts to you</span>
          </h1>

          <p className="hero-subtitle">
            Xylo runs realistic, voice-driven mock interviews — generating
            questions that respond to your answers, transcribing your speech,
            and reading your expressions in real time, so you walk into the
            real thing prepared.
          </p>

          <div className="hero-cta">
            <Link href="/interview" className="btn-primary">
              Start a free interview
              <span className="btn-arrow">→</span>
            </Link>
            <a href="#how" className="btn-secondary">
              See how it works
            </a>
          </div>

          <ul className="hero-trust" aria-label="Highlights">
            <li>
              <IconCheckCircle size={15} />
              No sign-up required
            </li>
            <li>
              <IconCheckCircle size={15} />
              Voice &amp; webcam based
            </li>
            <li>
              <IconCheckCircle size={15} />
              Instant scored feedback
            </li>
          </ul>
        </section>

        <section id="features" className="landing-section">
          <div className="section-head reveal">
            <span className="section-eyebrow">Capabilities</span>
            <h2 className="section-title">Everything a great interview needs</h2>
            <p className="section-sub">
              Each part of the interview is handled by a purpose-built model,
              working together to give you a realistic and measurable practice
              session.
            </p>
          </div>

          <div className="landing-features">
            <article className="feature-card reveal">
              <div className="feature-icon">
                <IconBrain size={22} />
              </div>
              <h3>Adaptive questioning</h3>
              <p>
                Llama 3.3 70B generates contextual questions that evolve based
                on your previous answers and the role you&apos;re targeting.
              </p>
            </article>

            <article className="feature-card reveal">
              <div className="feature-icon">
                <IconActivity size={22} />
              </div>
              <h3>Emotion analysis</h3>
              <p>
                Real-time facial expression tracking helps you project
                confidence and learn to stay composed under pressure.
              </p>
            </article>

            <article className="feature-card reveal">
              <div className="feature-icon">
                <IconMic size={22} />
              </div>
              <h3>Speech recognition</h3>
              <p>
                Whisper-powered transcription captures your spoken answers
                accurately and instantly — just talk, like a real interview.
              </p>
            </article>

            <article className="feature-card reveal">
              <div className="feature-icon">
                <IconCheckCircle size={22} />
              </div>
              <h3>Scored feedback</h3>
              <p>
                Every answer is evaluated against a clear rubric, giving you an
                honest score and a summary you can actually act on.
              </p>
            </article>
          </div>
        </section>

        <section id="how" className="landing-section">
          <div className="section-head reveal">
            <span className="section-eyebrow">How it works</span>
            <h2 className="section-title">Three steps to a sharper interview</h2>
          </div>

          <ol className="steps">
            <li className="step reveal">
              <span className="step-num">1</span>
              <h3>Start the session</h3>
              <p>
                Open the interview in your browser and allow mic and camera.
                Xylo greets you and sets the scene — no account, no install.
              </p>
            </li>
            <li className="step reveal">
              <span className="step-num">2</span>
              <h3>Answer out loud</h3>
              <p>
                Respond by voice as questions adapt to you. Your speech is
                transcribed and your expressions are read live as you talk.
              </p>
            </li>
            <li className="step reveal">
              <span className="step-num">3</span>
              <h3>Review your score</h3>
              <p>
                Get a per-question evaluation and an overall summary, so you
                know exactly where to focus before the real interview.
              </p>
            </li>
          </ol>
        </section>

        <section id="tech" className="landing-section">
          <div className="section-head reveal">
            <span className="section-eyebrow">Technology</span>
            <h2 className="section-title">Built on best-in-class models</h2>
          </div>
          <ul className="tech-row" aria-label="Technologies used">
            <li className="tech-chip reveal">
              <IconBrain size={16} />
              Llama 3.3 70B
            </li>
            <li className="tech-chip reveal">
              <IconMic size={16} />
              Whisper STT
            </li>
            <li className="tech-chip reveal">
              <IconActivity size={16} />
              DeepFace
            </li>
            <li className="tech-chip reveal">
              <IconCamera size={16} />
              Neural TTS
            </li>
          </ul>
        </section>

        <section className="landing-final">
          <div className="final-card reveal">
            <h2>Ready to ace your next interview?</h2>
            <p>
              Run a full mock interview right now — it takes a few minutes and
              costs nothing.
            </p>
            <Link href="/interview" className="btn-primary">
              Start your interview
              <span className="btn-arrow">→</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="nav-logo">
          <span className="nav-logo-icon">◈</span>
          <span>Xylo</span>
        </div>
        <p className="footer-tagline">AI Virtual Interview Assistant</p>
        <p className="footer-copy">
          © {new Date().getFullYear()} Xylo. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
