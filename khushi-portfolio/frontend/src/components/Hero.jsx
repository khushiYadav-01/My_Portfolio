import { useEffect, useState } from "react";
import { ArrowRight } from "../icons";

const ROLES = ["LLM applications", "RAG systems", "computer vision models", "production ML pipelines"];

const CHIPS = [
  { label: "Python", a: "-90deg", c: "var(--amber)" },
  { label: "PyTorch", a: "-18deg", c: "var(--coral)" },
  { label: "LLMs", a: "54deg", c: "var(--violet)" },
  { label: "MLOps", a: "126deg", c: "var(--teal)" },
  { label: "RAG", a: "198deg", c: "var(--amber)" }
];

// Numbers come straight from the projects section.
const STATS = [
  { num: "41%", label: "faster support-ticket response" },
  { num: "1.2k+", label: "employee queries answered weekly" },
  { num: "18%", label: "fewer stockouts from forecasting" },
  { num: "5", label: "production models monitored" }
];

export default function Hero() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % ROLES.length), 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <section id="home">
      <div className="hero-bg" aria-hidden="true">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />
        <div className="hero-grid-lines" />
      </div>

      <div className="hero-inner">
        <div>
          <div className="status-pill load" style={{ "--d": "0.1s" }}>
            <span className="pulse-dot"></span>
            <span><b>Open to opportunities</b> · Bengaluru, India</span>
          </div>

          <h1 className="hero-name load" style={{ "--d": "0.2s" }}>
            Khushi <br />
            <span className="serif grad-text">Yadav</span>
          </h1>

          <p className="hero-role load" style={{ "--d": "0.35s" }}>
            <span className="muted">AI Engineer building </span>
            <span className="rotator">
              <span className="word" key={i}>{ROLES[i]}</span>
              <span className="caret" />
            </span>
          </p>

          <p className="hero-tag load" style={{ "--d": "0.45s" }}>
            I build machine learning systems end to end — from the first messy notebook cell to the
            model quietly doing its job in production.
          </p>

          <div className="btn-row load" style={{ "--d": "0.55s" }}>
            <a href="#projects" className="btn primary">
              View my work <ArrowRight />
            </a>
            <a href="#contact" className="btn ghost">
              Get in touch
            </a>
          </div>
        </div>

        <div className="orbit-wrap load" style={{ "--d": "0.4s" }} aria-hidden="true">
          <div className="orbit-glow" />
          <div className="ring r1" />
          <div className="ring r2" />
          <div className="ring-arc" />
          <div className="avatar"><span className="grad-text">KY</span></div>
          <div className="orbit">
            {CHIPS.map((c) => (
              <div key={c.label} className="chip" style={{ "--a": c.a }}>
                <span style={{ "--c": c.c }}><i />{c.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="stats load" style={{ "--d": "0.7s" }}>
        {STATS.map((s) => (
          <div className="stat" key={s.label}>
            <div className="stat-num grad-text">{s.num}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="scroll-hint" aria-hidden="true" />
    </section>
  );
}
