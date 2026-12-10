import { useEffect, useState } from "react";
import { useReveal } from "../useReveal";
import { spot } from "../spot";
import { ArrowRight, GitHub } from "../icons";
import Workbench from "./Workbench";
import { FacultyVisual, TypesetterVisual, RecommenderVisual, ImageVisual } from "./ProjectVisuals";

const ACCENTS = ["#ff6b91", "#5fd9b4", "#7fd4dc", "#ffb27a"];

function Visual({ p }) {
  if (p.visual === "faculty") return <FacultyVisual />;
  if (p.visual === "typesetter") return <TypesetterVisual />;
  if (p.visual === "recommender") return <RecommenderVisual />;
  if (p.image)
    return <ImageVisual src={p.image} alt={`${p.title} dashboard`} url="localhost:5173 / audit-dashboard" />;
  return null;
}

function CaseStudy({ p, i }) {
  const accent = ACCENTS[i % ACCENTS.length];
  const external = p.link?.startsWith("http");

  return (
    <article className={`case reveal ${i % 2 ? "flip" : ""}`} style={{ "--accent": accent }}>
      <div className="case-visual glass spot" onMouseMove={spot}>
        <div className="case-glow" />
        <Visual p={p} />
      </div>

      <div className="case-info">
        <div className="case-meta">
          <span className="case-num">{String(i + 1).padStart(2, "0")}</span>
          <span className="proj-tag">{p.categoryLabel}</span>
          {p.status && <span className="case-status"><i />{p.status}</span>}
        </div>

        <h3 className="case-title">{p.title}</h3>
        {p.tagline && <p className="case-tagline serif">{p.tagline}</p>}
        <p className="case-desc">{p.description}</p>

        {p.metrics?.length > 0 && (
          <div className="case-metrics">
            {p.metrics.map((m) => (
              <div key={m.label}>
                <strong>{m.value}</strong>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
        )}

        {p.highlights?.length > 0 && (
          <ul className="case-highlights">
            {p.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
        )}

        <div className="proj-stack">
          {(p.stack || []).map((s) => <span key={s}>{s}</span>)}
        </div>

        {p.link && (
          <a
            href={p.link}
            className="btn ghost case-btn"
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            <GitHub /> View on GitHub <ArrowRight />
          </a>
        )}
      </div>
    </article>
  );
}

export default function Projects() {
  const ref = useReveal();
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => {
        setProjects(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  // useReveal only scans on mount; observe cards that arrive after the fetch.
  useEffect(() => {
    if (status !== "ready" || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.12 }
    );
    ref.current.querySelectorAll(".case").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [status, ref]);

  return (
    <section id="projects" ref={ref}>
      <div className="section-head">
        <div className="reveal">
          <div className="eyebrow">Selected work</div>
          <h2 className="section-title">
            Things I've built, <span className="serif grad-text">end to end.</span>
          </h2>
        </div>
        <p className="section-sub reveal" style={{ "--d": "0.1s" }}>
          Each one started with a real, slightly annoying problem, and ended as a working product with an API, a UI and receipts.
        </p>
      </div>

      <Workbench />

      {status === "loading" && <div className="glass skeleton" style={{ minHeight: 420 }} />}
      {status === "error" && (
        <p className="proj-error">Couldn't load projects right now. Please refresh, or see them on GitHub.</p>
      )}

      {status === "ready" && (
        <div className="case-list">
          {projects.map((p, i) => <CaseStudy key={p.id} p={p} i={i} />)}
        </div>
      )}
    </section>
  );
}
