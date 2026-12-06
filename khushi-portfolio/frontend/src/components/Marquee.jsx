const ROW1 = ["Python", "Gemini", "Vertex AI", "LLMs", "Deepgram", "Prompt Engineering"];
const ROW2 = ["FastAPI", "React", "Docker", "OCR", "Pandas", "SQL", "Typst"];
const ACCENT = new Set(["LLMs", "OCR", "Python", "Docker"]);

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
