import { useReveal } from "../useReveal";
import { spot } from "../spot";
import { Spark, Eye, Layers, Database } from "../icons";

const AREAS = [
  {
    size: "b-lg",
    icon: Spark,
    c: "var(--amber)",
    title: "LLMs & Retrieval-Augmented Generation",
    text: "Fine-tuning language models and building RAG assistants that answer from your own documents — grounded, evaluated and fast enough for daily use.",
    tools: ["Transformers", "LangChain", "pgvector", "FAISS", "OpenAI API"]
  },
  {
    size: "b-sm",
    icon: Eye,
    c: "var(--coral)",
    title: "Computer Vision",
    text: "Lightweight vision models that run in real time on live camera feeds.",
    tools: ["PyTorch", "OpenCV", "ONNX"]
  },
  {
    size: "b-md",
    icon: Layers,
    c: "var(--violet)",
    title: "MLOps & Deployment",
    text: "Packaging models as APIs, shipping them in containers, and monitoring drift so silent failures get caught early.",
    tools: ["FastAPI", "Docker", "AWS", "Grafana"]
  },
  {
    size: "b-md",
    icon: Database,
    c: "var(--teal)",
    title: "Data & Forecasting Pipelines",
    text: "Turning spreadsheets and raw tables into scheduled, reliable pipelines that feed real business decisions.",
    tools: ["SQL", "Airflow", "scikit-learn", "Python"]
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
              className={`glass spot reveal ${a.size}`}
              style={{ "--d": `${0.08 * i}s`, "--c": a.c }}
              onMouseMove={spot}
            >
              {a.size === "b-lg" && (
                <svg className="viz" viewBox="0 0 200 200" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((r) =>
                    [0, 1, 2, 3, 4].map((c) => (
                      <circle key={`${r}-${c}`} cx={20 + c * 40} cy={20 + r * 40} r="3" fill="rgba(245,165,36,0.6)" />
                    ))
                  )}
                  <path
                    d="M20 20 L60 60 L100 20 L140 100 L180 60 M60 140 L100 100 L140 180 M20 180 L60 140 L100 180"
                    stroke="rgba(245,165,36,0.25)"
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
