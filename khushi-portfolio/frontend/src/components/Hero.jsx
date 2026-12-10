import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "../icons";

// Each role is shown with the project that proves it, running on the 3D monitor.
const ROLES = [
  { word: "multimodal analysis tools", demo: "faculty", label: "Faculty Studio" },
  { word: "document AI pipelines", demo: "finance", label: "Finance AI" },
  { word: "publishing automation", demo: "typesetter", label: "Typesetter" },
  { word: "recommender systems", demo: "movies", label: "Movie Picks" }
];

// The visitor's own choice wins; otherwise follow the system's reduced-motion setting.
function startsMoving() {
  try {
    const saved = localStorage.getItem("hero-motion");
    if (saved) return saved === "on";
  } catch {
    /* storage blocked */
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Hero() {
  const [i, setI] = useState(0);
  const [live, setLive] = useState(false);
  const [moving, setMoving] = useState(startsMoving);
  const host = useRef(null);
  const desk = useRef(null);
  const now = useRef({});
  now.current = { i, moving };

  // Restarts whenever i changes, so a picked project gets its full time on screen.
  useEffect(() => {
    if (!moving) return;
    const t = setTimeout(() => setI((v) => (v + 1) % ROLES.length), 6500);
    return () => clearTimeout(t);
  }, [i, moving]);

  useEffect(() => {
    let cancelled = false;
    const fonts = ["600 30px Inter", "500 33px 'JetBrains Mono'", "400 58px 'Instrument Serif'"];
    Promise.all([import("../three/desk"), ...fonts.map((f) => document.fonts?.load(f).catch(() => {}))])
      .then(([{ mountDesk }]) => {
        if (cancelled) return;
        desk.current = mountDesk(host.current, ROLES[now.current.i].demo, now.current.moving);
        setLive(true);
      })
      .catch(() => {}); // no WebGL: the static monogram stays
    return () => {
      cancelled = true;
      desk.current?.dispose();
      desk.current = null;
    };
  }, []);

  useEffect(() => desk.current?.show(ROLES[i].demo), [i]);

  const toggleMotion = () => {
    const on = !moving;
    setMoving(on);
    desk.current?.setMotion(on);
    try {
      localStorage.setItem("hero-motion", on ? "on" : "off");
    } catch {
      /* storage blocked */
    }
  };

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

        <div className="desk load" style={{ "--d": "0.3s" }}>
          <div className="desk-glow" aria-hidden="true" />
          <div className="desk-stage" ref={host} aria-hidden="true">
            {!live && <span className="desk-fallback grad-text">KY</span>}
          </div>
          {live && (
            <div className="desk-nav">
              <div role="group" aria-label="Project on the 3D monitor">
                {ROLES.map((r, k) => (
                  <button key={r.demo} type="button" className={k === i ? "on" : ""} aria-pressed={k === i} onClick={() => setI(k)}>
                    {r.label}
                  </button>
                ))}
              </div>
              <button type="button" className="desk-motion" onClick={toggleMotion} aria-label={moving ? "Pause 3D animation" : "Play 3D animation"}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={moving ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="scroll-hint" aria-hidden="true" />
    </section>
  );
}
