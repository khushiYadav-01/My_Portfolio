import { useEffect, useState } from "react";
import { useReveal } from "../useReveal";
import { spot } from "../spot";
import { ArrowRight } from "../icons";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "nlp", label: "NLP / LLMs" },
  { key: "cv", label: "Computer Vision" },
  { key: "data", label: "Data / MLOps" }
];

const ACCENTS = { nlp: "#f5a524", cv: "#2dd4bf", data: "#b06cff" };

// Bold any metric in a description (41%, 1,200+, five, …) so results stand out.
function highlight(text) {
  return text
    .split(/(\d[\d,.]*\s?%|\d[\d,.]*\+|\bfive\b|\btwo\b)/gi)
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export default function Projects() {
  const ref = useReveal();
  const [projects, setProjects] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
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

  const visible =
    activeFilter === "all" ? projects : projects.filter((p) => p.category === activeFilter);

  return (
    <section id="projects" ref={ref}>
      <div className="section-head">
        <div className="reveal">
          <div className="eyebrow">Selected work</div>
          <h2 className="section-title">
            Problems I got paid — or curious enough — to <span className="serif grad-text">obsess</span> over.
          </h2>
        </div>
        <div className="filter-row reveal" style={{ "--d": "0.1s" }} role="tablist">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={activeFilter === f.key}
              className={`filter ${activeFilter === f.key ? "active" : ""}`}
              onClick={() => setActiveFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {status === "loading" && (
        <div className="project-grid">
          {[0, 1, 2].map((i) => <div key={i} className="glass skeleton" />)}
        </div>
      )}
      {status === "error" && (
        <p className="proj-error">Couldn't reach the API. Make sure the backend is running on port 4000.</p>
      )}

      {status === "ready" && (
        <div className="project-grid" key={activeFilter}>
          {visible.map((p, i) => (
            <article
              key={p.id}
              className="glass spot proj-card"
              style={{ "--accent": ACCENTS[p.category] || "#f5a524", "--d": `${i * 0.07}s` }}
              onMouseMove={spot}
            >
              <div className="proj-head">
                <span className="proj-tag">{p.categoryLabel || p.category}</span>
                <span className="proj-num">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3>{p.title}</h3>
              <p>{highlight(p.description)}</p>
              <div className="proj-foot">
                <div className="proj-stack">
                  {(p.stack || []).map((s) => <span key={s}>{s}</span>)}
                </div>
                <a href={p.link || "#"} className="proj-link" aria-label={`View ${p.title}`}>
                  <ArrowRight />
                </a>
              </div>
            </article>
          ))}
          {visible.length === 0 && <p className="proj-empty">No projects in this category yet.</p>}
        </div>
      )}
    </section>
  );
}
