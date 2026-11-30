const ROW1 = ["Python", "PyTorch", "Transformers", "LLM Fine-tuning", "RAG Systems", "LangChain"];
const ROW2 = ["MLOps", "Docker", "AWS", "FastAPI", "SQL", "Computer Vision"];
const ACCENT = new Set(["LLM Fine-tuning", "MLOps", "Computer Vision", "Python"]);

function Row({ items, reverse }) {
  const loop = [...items, ...items, ...items, ...items]; // long enough for a seamless loop
  return (
    <div className={`marquee-row ${reverse ? "rev" : ""}`}>
      {loop.map((s, i) => (
        <span key={i} className={ACCENT.has(s) ? "acc" : ""}>{s}</span>
      ))}
    </div>
  );
}

export default function Marquee() {
  return (
    <div className="marquee" aria-label="Skills">
      <Row items={ROW1} />
      <Row items={ROW2} reverse />
    </div>
  );
}
