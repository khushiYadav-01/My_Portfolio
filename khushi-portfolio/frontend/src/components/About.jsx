import { useReveal } from "../useReveal";

const POINTS = [
  { x: 40, y: 50, year: "2019", label: "wrote my first for-loop" },
  { x: 280, y: 128, year: "2021", label: "first ML model, mostly wrong" },
  { x: 450, y: 180, year: "2022", label: "internship, first real dataset" },
  { x: 650, y: 210, year: "2023", label: "shipped a model to production" },
  { x: 960, y: 238, year: "Now", label: "building AI people rely on" }
];

const PATH =
  "M40,50 C 160,62 220,92 280,128 C 340,164 390,166 450,180 C 530,198 590,198 650,210 C 760,228 860,234 960,238";

export default function About() {
  const ref = useReveal();

  return (
    <section id="about" ref={ref}>
      <div className="section-head">
        <div className="reveal">
          <div className="eyebrow">How I got here</div>
          <h2 className="section-title">
            Every model starts with a high loss. <span className="serif grad-text">So did I.</span>
          </h2>
        </div>
      </div>

      <div className="glass curve-card reveal">
        <div className="curve-top">
          <span className="legend"><i /> training_loss · career.log</span>
          <span>epoch 2019 → now</span>
        </div>
        <div className="curve-wrap">
          <svg
            viewBox="0 0 1000 270"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Career timeline shown as a falling loss curve from 2019 to now"
          >
            <defs>
              <linearGradient id="lossGrad" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#f5a524" />
                <stop offset="50%" stopColor="#ff6a5c" />
                <stop offset="100%" stopColor="#b06cff" />
              </linearGradient>
              <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,106,92,0.22)" />
                <stop offset="100%" stopColor="rgba(255,106,92,0)" />
              </linearGradient>
            </defs>
            <g className="curve-grid">
              {[60, 120, 180, 240].map((y) => <line key={y} x1="0" x2="1000" y1={y} y2={y} />)}
            </g>
            <path className="curve-area" d={`${PATH} L960,270 L40,270 Z`} />
            <path className="curve-path" d={PATH} />
            {POINTS.map((p, i) => {
              const last = i === POINTS.length - 1;
              return (
                <g key={p.year} className="curve-pt" style={{ transitionDelay: `${0.4 + i * 0.35}s` }}>
                  <circle className="halo" cx={p.x} cy={p.y} r="12" />
                  <circle className="core" cx={p.x} cy={p.y} r="5" />
                  <text x={p.x} y={p.y - 34} className="curve-year" textAnchor={last ? "end" : "start"}>{p.year}</text>
                  <text x={p.x} y={p.y - 18} className="curve-label" textAnchor={last ? "end" : "start"}>{p.label}</text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="story-copy">
        <div className="reveal">
          <p>
            It started with a for-loop that refused to stop, a laptop fan that wouldn't quiet down,
            and a small, stubborn question: <strong>why did the model get this one wrong?</strong> That
            question turned into a habit, and the habit turned into a career.
          </p>
          <p className="pull">
            "I like the parts other people skip — the messy data, the failed run, the 3 a.m. bug
            that turns out to be one misplaced index."
          </p>
        </div>
        <div className="reveal" style={{ "--d": "0.12s" }}>
          <p>
            Since then I've worked across the stack that makes AI systems actually usable:{" "}
            <strong>cleaning and shaping data, training and fine-tuning models, and wiring them into
            products</strong> people rely on without ever thinking about the math underneath.
          </p>
          <p>
            I care less about chasing the newest architecture and more about whether the thing I
            built actually helps someone. When I'm not training models, I'm sketching interfaces in
            a notebook or reading papers on the train.
          </p>
        </div>
      </div>
    </section>
  );
}
