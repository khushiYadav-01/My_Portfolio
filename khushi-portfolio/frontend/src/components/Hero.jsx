import { useEffect, useState } from "react";
import { ArrowRight } from "../icons";

const ROLES = ["LLM applications", "document AI pipelines", "multimodal analysis tools", "full-stack AI products"];

const CHIPS = [
  { label: "Python", a: "-90deg", c: "var(--amber)" },
  { label: "Gemini", a: "-18deg", c: "var(--coral)" },
  { label: "LLMs", a: "54deg", c: "var(--violet)" },
  { label: "FastAPI", a: "126deg", c: "var(--teal)" },
  { label: "OCR", a: "198deg", c: "var(--amber)" }
];

// Numbers come straight from the projects' READMEs.
const STATS = [
  { num: "86 min", label: "lecture analysed end to end by Gemini" },
  { num: "134", label: "verified evidence items from one lecture" },
  { num: "3", label: "anomaly checks on every invoice" },
  { num: "5", label: "print formats from one Word file" }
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
