import { useEffect, useRef, useState } from "react";
import { useReveal } from "../useReveal";

const PROJECTS = [
  { id: "faculty", name: "Faculty Excellence Studio", kind: "Multimodal AI", c: "#5b5fd6" },
  { id: "finance", name: "Financial Document Intelligence", kind: "Document AI", c: "#0fa08b" },
  { id: "typesetter", name: "Typesetter", kind: "Publishing AI", c: "#e0508b" },
  { id: "movies", name: "Movie Recommendation System", kind: "Machine learning", c: "#e07a2f" }
];

// Which project uses which tool (keep in step with data/projects.json).
const TOOLS = [
  { name: "Python", in: ["faculty", "finance", "typesetter", "movies"] },
  { name: "Gemini", in: ["faculty", "typesetter"] },
  { name: "FastAPI", in: ["faculty", "finance"] },
  { name: "scikit-learn", in: ["movies"] },
  { name: "React", in: ["faculty", "finance"] },
  { name: "Tesseract", in: ["finance"] },
  { name: "Typst", in: ["typesetter"] },
  { name: "Pandas", in: ["finance", "movies"] },
  { name: "Deepgram", in: ["faculty"] },
  { name: "Docker", in: ["finance"] },
  { name: "pytest", in: ["typesetter", "movies"] },
  { name: "Vertex AI", in: ["faculty"] },
  { name: "SciPy", in: ["movies"] },
  { name: "SQLAlchemy", in: ["finance"] },
  { name: "mypy", in: ["typesetter"] },
  { name: "FFmpeg", in: ["faculty"] },
  { name: "Streamlit", in: ["movies"] },
  { name: "SQLite", in: ["faculty"] },
  { name: "ruff", in: ["typesetter"] },
  { name: "GitHub Actions", in: ["movies"] }
];

// Evenly spread starting positions on a unit sphere.
const NODES = TOOLS.map((_, i) => {
  const y = 1 - (2 * (i + 0.5)) / TOOLS.length;
  const r = Math.sqrt(1 - y * y);
  const a = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});

// Two tools are linked when they were used together in a project.
const LINKS = [];
TOOLS.forEach((a, i) =>
  TOOLS.forEach((b, j) => {
    if (j <= i) return;
    const shared = a.in.filter((p) => b.in.includes(p));
    if (shared.length) LINKS.push({ i, j, shared });
  })
);

export default function Toolkit() {
  const ref = useReveal();
  const stage = useRef(null);
  const canvas = useRef(null);
  const labels = useRef([]);
  const [project, setProject] = useState(null);
  const [tool, setTool] = useState(null);
  const focus = useRef({ project: null, tool: null });
  focus.current = { project, tool };

  useEffect(() => {
    const el = stage.current;
    const cv = canvas.current;
    const g = cv.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glow = TOOLS.map(() => 0.6);
    const view = { yaw: 0.4, pitch: -0.2, vy: 0, vx: 0, down: false, x: 0, y: 0 };
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const { project: p, tool: t } = focus.current;

      if (!view.down) {
        const idle = reduced || t !== null ? 0 : 0.16; // hold still while a tool is being read
        view.yaw += (idle + view.vy) * dt;
        view.pitch += view.vx * dt;
        view.pitch += (-0.2 - view.pitch) * Math.min(1, dt * 0.6);
        view.vy *= Math.exp(-dt * 2.5);
        view.vx *= Math.exp(-dt * 2.5);
      }

      const cy = Math.cos(view.yaw);
      const sy = Math.sin(view.yaw);
      const cx = Math.cos(view.pitch);
      const sx = Math.sin(view.pitch);
      const rx = Math.min(w * 0.4, h * 0.5);
      const ry = h * 0.41;

      const pts = NODES.map(([x, y, z], i) => {
        const on = t !== null ? i === t || TOOLS[i].in.some((q) => TOOLS[t].in.includes(q)) : !p || TOOLS[i].in.includes(p);
        const target = on ? 1 : 0.12;
        glow[i] += (target - glow[i]) * (reduced ? 1 : Math.min(1, dt * 6));
        const s = 0.72 + glow[i] * 0.28; // unrelated tools sink towards the centre
        const x1 = x * cy + z * sy;
        const z1 = z * cy - x * sy;
        const y1 = y * cx - z1 * sx;
        const z2 = z1 * cx + y * sx;
        const k = 2.8 / (2.8 - z2 * s);
        return { x: w / 2 + x1 * s * rx * k * 0.92, y: h / 2 + y1 * s * ry * k * 0.92, z: z2, k };
      });

      g.clearRect(0, 0, w, h);
      for (const { i, j, shared } of LINKS) {
        const lit = t !== null ? i === t || j === t : p ? shared.includes(p) : false;
        const idle = t === null && !p;
        if (!lit && !idle) continue;
        const a = pts[i];
        const b = pts[j];
        const depth = (a.z + b.z + 2.6) / 4.6;
        g.globalAlpha = Math.max(0, depth) * (lit ? 0.5 * Math.min(glow[i], glow[j]) : 0.24);
        g.strokeStyle = lit ? PROJECTS.find((q) => q.id === (p && t === null ? p : shared[0])).c : "#6a66c9";
        g.lineWidth = lit ? 1.2 : 0.8;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        if (lit && !reduced) {
          // a pulse of data running along the link
          const u = (now / 1800 + i * 0.13 + j * 0.07) % 1;
          g.globalAlpha = Math.max(0, depth) * 0.9;
          g.fillStyle = "#15142b";
          g.beginPath();
          g.arc(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 1.5, 0, 7);
          g.fill();
        }
      }
      g.globalAlpha = 1;

      pts.forEach((q, i) => {
        const l = labels.current[i];
        if (!l) return;
        const depth = (q.z + 1) / 2;
        l.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-50%) scale(${(0.74 + depth * 0.38).toFixed(3)})`;
        l.style.opacity = ((0.35 + depth * 0.65) * (0.15 + glow[i] * 0.85)).toFixed(3);
        l.style.zIndex = Math.round(depth * 100);
      });
    };

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);

    const down = (e) => Object.assign(view, { down: true, x: e.clientX, y: e.clientY, vy: 0, vx: 0 });
    const move = (e) => {
      if (!view.down) return;
      const dx = (e.clientX - view.x) * 0.006;
      const dy = (e.clientY - view.y) * 0.004;
      view.yaw += dx;
      view.pitch = Math.max(-0.9, Math.min(0.9, view.pitch - dy));
      view.vy = Math.max(-4, Math.min(4, dx * 40));
      view.vx = 0;
      view.x = e.clientX;
      view.y = e.clientY;
    };
    const up = () => (view.down = false);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const colour = PROJECTS.find((p) => p.id === project)?.c;

  return (
    <section id="toolkit" ref={ref}>
      <div className="kit">
        <div className="kit-head reveal">
          <div className="eyebrow">Toolkit</div>
          <h2 className="section-title">
            Every tool here has <span className="serif grad-text">a project behind it.</span>
          </h2>
          <p className="section-sub">
            Pick a project to light up what it's built with, or a tool to see where I've used it. Drag to spin.
          </p>
        </div>

        <div className="kit-list reveal" role="group" aria-label="Highlight tools by project">
          {PROJECTS.map((p) => {
            const on = tool !== null ? TOOLS[tool].in.includes(p.id) : project === p.id;
            return (
              <button
                key={p.id}
                type="button"
                className={on ? "on" : ""}
                style={{ "--c": p.c }}
                aria-pressed={project === p.id}
                onClick={() => {
                  setTool(null);
                  setProject(project === p.id ? null : p.id);
                }}
              >
                <i />
                <span>
                  <b>{p.name}</b>
                  <small>{p.kind} · {TOOLS.filter((t) => t.in.includes(p.id)).length} tools</small>
                </span>
              </button>
            );
          })}
        </div>

        <div className="kit-stage reveal" ref={stage} style={{ "--c": colour || "#9b7ff0" }}>
          <canvas ref={canvas} aria-hidden="true" />
          {TOOLS.map((t, i) => (
            <button
              key={t.name}
              type="button"
              ref={(el) => (labels.current[i] = el)}
              className={`kit-node ${tool === i ? "hot" : ""} ${project && t.in.includes(project) ? "lit" : ""}`}
              aria-label={`${t.name}, used in ${t.in.map((id) => PROJECTS.find((p) => p.id === id).name).join(", ")}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setTool(i)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setTool(null)}
              onFocus={() => setTool(i)}
              onBlur={() => setTool(null)}
              onClick={() => setTool(i)}
            >
              <i style={{ background: PROJECTS.find((p) => p.id === (t.in.includes(project) ? project : t.in[0])).c }} />
              {t.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
