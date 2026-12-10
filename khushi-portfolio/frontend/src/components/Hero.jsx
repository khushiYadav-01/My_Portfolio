import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "../icons";

// Each role has a matching 3D shape that the particles form.
const ROLES = [
  { word: "things that ship", shape: "monogram", label: "Khushi Yadav" },
  { word: "LLM applications", shape: "network", label: "Neural network" },
  { word: "document AI pipelines", shape: "pages", label: "Documents" },
  { word: "multimodal analysis tools", shape: "media", label: "Audio and video" },
  { word: "full-stack AI products", shape: "stack", label: "Full stack" }
];

export default function Hero() {
  const [i, setI] = useState(0);
  const [live, setLive] = useState(false);
  const host = useRef(null);
  const particles = useRef(null);
  const shown = useRef(0);

  // Restarts whenever i changes, so a picked shape gets its full time on screen.
  useEffect(() => {
    const t = setTimeout(() => setI((v) => (v + 1) % ROLES.length), 5200);
    return () => clearTimeout(t);
  }, [i]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([import("../three/particles"), document.fonts?.load("800 190px Inter").catch(() => {})])
      .then(([{ mountParticles }]) => {
        if (cancelled) return;
        particles.current = mountParticles(host.current, ROLES[shown.current].shape);
        setLive(true);
      })
      .catch(() => {}); // no WebGL: the static monogram stays
    return () => {
      cancelled = true;
      particles.current?.dispose();
      particles.current = null;
    };
  }, []);

  useEffect(() => {
    if (shown.current === i) return;
    shown.current = i;
    particles.current?.morph(ROLES[i].shape);
  }, [i]);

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
              <span className="word" key={i}>{ROLES[i].word}</span>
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

        <div className="morph load" style={{ "--d": "0.3s" }}>
          <div className="morph-glow" aria-hidden="true" />
          <div className="morph-stage" ref={host} aria-hidden="true">
            {!live && <span className="morph-fallback grad-text">KY</span>}
          </div>
          {live && (
            <div className="morph-nav" role="group" aria-label="Choose a 3D shape">
              {ROLES.map((r, k) => (
                <button
                  key={r.shape}
                  type="button"
                  className={k === i ? "on" : ""}
                  aria-label={r.label}
                  aria-pressed={k === i}
                  onClick={() => setI(k)}
                >
                  <i />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="scroll-hint" aria-hidden="true" />
    </section>
  );
}
