import { useEffect, useRef, useState } from "react";

const DEMOS = [
  { id: "faculty", label: "Faculty Studio" },
  { id: "finance", label: "Finance AI" },
  { id: "typesetter", label: "Typesetter" },
  { id: "movies", label: "Movie Picks" }
];

// The visitor's own choice wins; otherwise follow the system's reduced-motion setting.
function startsMoving() {
  try {
    const saved = localStorage.getItem("desk-motion");
    if (saved) return saved === "on";
  } catch {
    /* storage blocked */
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// A 3D desk whose monitor runs a small demo of each project.
export default function Workbench() {
  const [i, setI] = useState(0);
  const [live, setLive] = useState(false);
  const [moving, setMoving] = useState(startsMoving);
  const host = useRef(null);
  const desk = useRef(null);
  const now = useRef({});
  now.current = { i, moving };

  // Restarts whenever i changes, so a picked project gets its full time on screen.
  useEffect(() => {
    if (!moving || !live) return;
    const t = setTimeout(() => setI((v) => (v + 1) % DEMOS.length), 6500);
    return () => clearTimeout(t);
  }, [i, moving, live]);

  // three.js is only fetched once the visitor gets near this section.
  useEffect(() => {
    let cancelled = false;
    const fonts = ["600 30px Inter", "500 33px 'JetBrains Mono'", "400 58px 'Instrument Serif'"];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        Promise.all([import("../three/desk"), ...fonts.map((f) => document.fonts?.load(f).catch(() => {}))])
          .then(([{ mountDesk }]) => {
            if (cancelled) return;
            desk.current = mountDesk(host.current, DEMOS[now.current.i].id, now.current.moving);
            setLive(true);
          })
          .catch(() => host.current?.parentElement.setAttribute("hidden", "")); // no WebGL: the case studies follow anyway
      },
      { rootMargin: "700px" }
    );
    io.observe(host.current);
    return () => {
      cancelled = true;
      io.disconnect();
      desk.current?.dispose();
      desk.current = null;
    };
  }, []);

  useEffect(() => desk.current?.show(DEMOS[i].id), [i]);

  const toggleMotion = () => {
    const on = !moving;
    setMoving(on);
    desk.current?.setMotion(on);
    try {
      localStorage.setItem("desk-motion", on ? "on" : "off");
    } catch {
      /* storage blocked */
    }
  };

  return (
    <div className="desk">
      <div className="desk-glow" aria-hidden="true" />
      <div className="desk-stage" ref={host} aria-hidden="true" />
      <div className="desk-nav" style={{ visibility: live ? "visible" : "hidden" }}>
        <div role="group" aria-label="Project on the 3D monitor">
          {DEMOS.map((d, k) => (
            <button key={d.id} type="button" className={k === i ? "on" : ""} aria-pressed={k === i} onClick={() => setI(k)}>
              {d.label}
            </button>
          ))}
        </div>
        <button type="button" className="desk-motion" onClick={toggleMotion} aria-label={moving ? "Pause 3D animation" : "Play 3D animation"}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={moving ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
          </svg>
        </button>
      </div>
    </div>
  );
}
