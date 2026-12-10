import { useReveal } from "../useReveal";
import { spot } from "../spot";
import { Spark, Eye, Layers, Database } from "../icons";

const AREAS = [
  {
    size: "b-lg",
    icon: Spark,
    c: "var(--accent)",
    title: "LLM & Multimodal AI",
    text: "Pipelines where Gemini reads transcripts and video frames together, with answers grounded in cited evidence so every claim can be traced back to a real moment.",
    tools: ["Gemini · Vertex AI", "Deepgram", "Prompt design", "FFmpeg", "Caching"]
  },
  {
    size: "b-sm",
    icon: Eye,
    c: "var(--peach)",
    title: "Document AI & OCR",
    text: "Turning invoices, PDFs and Word files into clean, structured data.",
    tools: ["Tesseract", "pdf2image", "Pillow"]
  },
  {
    size: "b-md",
    icon: Layers,
    c: "var(--sky)",
    title: "Full-stack AI Products",
    text: "FastAPI backends, React dashboards and Docker setups, so a model ships as something people can actually click on.",
    tools: ["FastAPI", "React", "Docker", "SQLAlchemy"]
  },
  {
    size: "b-md",
    icon: Database,
    c: "var(--mint)",
    title: "Data & Anomaly Detection",
    text: "Spotting duplicates, statistical outliers and policy breaks before they turn into real money lost.",
    tools: ["Pandas", "SQL", "SQLite", "Python"]
  }
];

export default function Expertise() {
  const ref = useReveal();

  return (
    <section id="expertise" ref={ref}>
      <div className="section-head">
        <div className="reveal">
          <div className="eyebrow">What I do</div>
          <h2 className="section-title">
            From raw data to <span className="serif grad-text">shipped</span> intelligence.
          </h2>
        </div>
        <p className="section-sub reveal" style={{ "--d": "0.1s" }}>
          I work across the whole ML lifecycle, so a model never gets stuck between the notebook and the product.
        </p>
      </div>

      <div className="bento">
        {AREAS.map((a, i) => {
          const Icon = a.icon;
          return (
            <article
              key={a.title}
              className={`glass spot tilt reveal ${a.size}`}
              style={{ "--d": `${0.08 * i}s`, "--c": a.c }}
              onMouseMove={spot}
            >
              {a.size === "b-lg" && (
                <svg className="viz" viewBox="0 0 200 200" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((r) =>
                    [0, 1, 2, 3, 4].map((c) => (
                      <circle key={`${r}-${c}`} cx={20 + c * 40} cy={20 + r * 40} r="3" fill="rgba(255,107,145,0.28)" />
                    ))
                  )}
                  <path
                    d="M20 20 L60 60 L100 20 L140 100 L180 60 M60 140 L100 100 L140 180 M20 180 L60 140 L100 180"
                    stroke="rgba(255,107,145,0.25)"
                    fill="none"
                  />
                </svg>
              )}
              <div className="icon-box"><Icon /></div>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
              <div className="tool-row">
                {a.tools.map((t) => <span key={t}>{t}</span>)}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
