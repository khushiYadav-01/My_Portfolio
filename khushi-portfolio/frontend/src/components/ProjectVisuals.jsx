// Illustrated product mock-ups for projects whose repos have no public screenshots.
// Pure HTML/CSS so they stay sharp at any size and match the site theme.

function Chrome({ url, children }) {
  return (
    <div className="mock">
      <div className="mock-bar">
        <i /><i /><i />
        <span className="mock-url">{url}</span>
      </div>
      <div className="mock-body">{children}</div>
    </div>
  );
}

const PINS = [
  { at: 8, c: "#f5a524" },
  { at: 21, c: "#2dd4bf" },
  { at: 37, c: "#ff6a5c" },
  { at: 52, c: "#f5a524" },
  { at: 66, c: "#b06cff" },
  { at: 81, c: "#2dd4bf" },
  { at: 92, c: "#ff6a5c" }
];

const GAPS = [
  { label: "Checks for understanding", you: 38, top: 82 },
  { label: "Real-world examples", you: 55, top: 78 },
  { label: "End-of-class recap", you: 22, top: 90 }
];

export function FacultyVisual() {
  return (
    <Chrome url="faculty-excellence.studio / teacher-improvement">
      <div className="fv">
        <div className="fv-left">
          <div className="fv-player">
            <div className="fv-board">
              <span className="fv-eq">F = m · a</span>
              <span className="fv-line w70" />
              <span className="fv-line w50" />
              <span className="fv-line w60" />
            </div>
            <div className="fv-play">▶</div>
            <span className="fv-time">12:40 / 85:52</span>
          </div>
          <div className="fv-wave">
            {Array.from({ length: 48 }).map((_, i) => (
              <span key={i} style={{ height: `${20 + Math.abs(Math.sin(i * 0.7) * 60) + (i % 5) * 4}%` }} />
            ))}
            {PINS.map((p, i) => (
              <b key={i} style={{ left: `${p.at}%`, "--c": p.c, animationDelay: `${i * 0.25}s` }} />
            ))}
          </div>
          <div className="fv-quote">
            <span className="fv-chip">▶ 12:40</span>
            “Pause — before I solve it, what do you think happens if the mass doubles?”
          </div>
        </div>

        <div className="fv-right">
          <div className="fv-title">Gap analysis</div>
          <div className="fv-sub">vs. Physics top-faculty playbook</div>
          {GAPS.map((g) => (
            <div className="fv-gap" key={g.label}>
              <div className="fv-gap-head"><span>{g.label}</span><em>{g.you}%</em></div>
              <div className="fv-bar">
                <i style={{ width: `${g.you}%` }} />
                <u style={{ left: `${g.top}%` }} />
              </div>
            </div>
          ))}
          <div className="fv-try">
            <small>TRY SAYING</small>
            “Let's recap the three ideas from today in 60 seconds.”
          </div>
        </div>
      </div>
    </Chrome>
  );
}

export function TypesetterVisual() {
  return (
    <Chrome url="typeset build chapter_03.docx --profile autobook">
      <div className="tv">
        <div className="tv-doc">
          <div className="tv-file">
            <span className="tv-ext">DOCX</span>
            chapter_03.docx
          </div>
          <div className="tv-messy">
            <span className="w80" /><span className="w40 off" /><span className="w90" />
            <span className="w60 off2" /><span className="w75" /><span className="w30 off" />
            <span className="w85" /><span className="w50 off2" />
          </div>
        </div>

        <div className="tv-arrow">
          <span>Autobook</span>
          <svg viewBox="0 0 60 16"><path d="M0 8h54M48 2l6 6-6 6" /></svg>
        </div>

        <div className="tv-book">
          <div className="tv-page back" />
          <div className="tv-page">
            <div className="tv-kicker">CHAPTER 3</div>
            <div className="tv-h">Laws of Motion</div>
            <div className="tv-cols">
              <div><span /><span /><span className="s" /><span /><span className="s" /></div>
              <div><span /><span className="s" /><span /><span /><span className="s" /></div>
            </div>
            <div className="tv-q">
              <b>Q 3.4</b> A 2 kg block is pushed with 10 N. Its acceleration is
              <div className="tv-opts">
                <span>A. 2 m/s²</span><span className="ok">B. 5 m/s²</span>
                <span>C. 10 m/s²</span><span>D. 20 m/s²</span>
              </div>
            </div>
            <div className="tv-folio">— 47 —</div>
          </div>
        </div>
      </div>
    </Chrome>
  );
}

// Real output of the recommender for "The Matrix" and the real evaluation numbers.
const PICKS = [
  { title: "Equilibrium", year: 2002, match: 79, g: ["#ff6a5c", "#b06cff"] },
  { title: "The Terminator", year: 1984, match: 76, g: ["#2dd4bf", "#1e3c72"] },
  { title: "Terminator 2", year: 1991, match: 74, g: ["#f5a524", "#c0392b"] }
];

const NDCG = [
  { label: "Popularity", value: 0.069 },
  { label: "Content", value: 0.015 },
  { label: "SVD", value: 0.094, best: true },
  { label: "Hybrid", value: 0.091, best: true }
];

export function RecommenderVisual() {
  return (
    <Chrome url="localhost:8501 / similar-movies">
      <div className="rv">
        <div className="rv-left">
          <div className="rv-search">
            <span className="rv-typed">the matrx</span>
            <span className="rv-arrow">→</span>
            <span className="rv-found">The Matrix (1999)</span>
          </div>
          <div className="rv-because">Because you liked <b>The Matrix</b> · hybrid</div>
          <div className="rv-cards">
            {PICKS.map((p, i) => (
              <div className="rv-card" key={p.title} style={{ animationDelay: `${i * 0.12}s` }}>
                <div className="rv-poster" style={{ background: `linear-gradient(135deg,${p.g[0]},${p.g[1]})` }}>
                  <span>{p.title}</span>
                  <small>{p.year}</small>
                </div>
                <span className="rv-match">{p.match}% match</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rv-right">
          <div className="rv-title">Evaluation</div>
          <div className="rv-sub">NDCG@10 on hidden ratings</div>
          {NDCG.map((m) => (
            <div className={`rv-metric ${m.best ? "best" : ""}`} key={m.label}>
              <div className="rv-metric-head"><span>{m.label}</span><em>{m.value.toFixed(3)}</em></div>
              <div className="rv-bar"><i style={{ width: `${(m.value / 0.1) * 100}%` }} /></div>
            </div>
          ))}
          <div className="rv-note">
            <small>RMSE</small> 0.943
          </div>
        </div>
      </div>
    </Chrome>
  );
}

export function ImageVisual({ src, alt, url }) {
  return (
    <Chrome url={url}>
      <div className="iv">
        <img src={src} alt={alt} loading="lazy" />
        <div className="iv-flag">
          <span className="dot" /> DUPLICATE · INV-2003 flagged
        </div>
      </div>
    </Chrome>
  );
}
