// Draws the monitor's picture: one small animated demo per project.
// Commands and figures come from the projects' own READMEs and sample data.
export const SCREEN_W = 1280;
export const SCREEN_H = 736;

const SANS = "Inter, system-ui, sans-serif";
const MONO = "'JetBrains Mono', monospace";
const ease = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

function box(g, x, y, w, h, r, fill, stroke) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 2;
    g.stroke();
  }
}

function text(g, s, x, y, size, color, { font = SANS, weight = 500, align = "left" } = {}) {
  g.font = `${weight} ${size}px ${font}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.fillText(s, x, y);
}

// A lecture being compared with the top-faculty playbook.
function faculty(g, t) {
  box(g, 40, 104, 690, 380, 18, "#173a31");
  text(g, "F = m · a", 90, 200, 70, "#eafff6", { font: "'Instrument Serif', serif", weight: 400 });
  [430, 330, 380].forEach((w, i) => box(g, 92, 246 + i * 34, w * ease(t / 2 - i * 0.2), 10, 5, "rgba(234,255,246,.4)"));
  g.beginPath();
  g.arc(620, 390, 48, 0, 7);
  g.fillStyle = "#f5a524";
  g.fill();
  g.beginPath();
  g.moveTo(606, 364);
  g.lineTo(646, 390);
  g.lineTo(606, 416);
  g.fillStyle = "#1a1005";
  g.fill();
  const head = (t * 0.09) % 1;
  for (let i = 0; i < 46; i++) {
    const h = 16 + Math.abs(Math.sin(i * 0.7) * 44 + Math.sin(i * 1.9 + t * 3) * 14);
    box(g, 44 + i * 15, 548 - h / 2, 9, h, 4, i / 46 < head ? "#f5a524" : "#4a4655");
  }
  box(g, 760, 104, 480, 488, 18, "#1b1924");
  text(g, "Gap analysis", 792, 164, 38, "#fff", { weight: 700 });
  [
    ["Checks for understanding", 0.38, 0.82],
    ["Real-world examples", 0.55, 0.78],
    ["End-of-class recap", 0.22, 0.9]
  ].forEach(([label, you, top], i) => {
    const y = 230 + i * 116;
    text(g, label, 792, y, 28, "#cfcad8");
    box(g, 792, y + 24, 416, 18, 9, "#34303f");
    box(g, 792, y + 24, 416 * you * ease(t / 1.6 - i * 0.25), 18, 9, "#ff6a5c");
    box(g, 792 + 416 * top, y + 14, 6, 38, 3, "#2dd4bf");
  });
  text(g, "▍top faculty", 792, 566, 24, "#2dd4bf");
}

// Invoices being read and checked; these rows are the project's sample data.
function finance(g, t) {
  const rows = [
    ["Skyline Travels", "INV-2002", "₹12,300", "CLEAN", "#2dd4bf"],
    ["Skyline Travels", "INV-2003", "₹12,300", "DUPLICATE", "#f5a524"],
    ["CloudSoft Technologies", "INV-2005", "₹9,40,000", "OUTLIER", "#ff6a5c"],
    ["Caf Bloom", "INV-2007", "₹9,800", "POLICY", "#b98aff"]
  ];
  [
    ["Documents", "8", "#fff"],
    ["Flagged", "3", "#ff6a5c"],
    ["Value at risk", "₹9,62,100", "#ff6a5c"]
  ].forEach(([label, value, c], i) => {
    const x = 40 + i * 406;
    box(g, x, 100, 388, 122, 16, "#1b1924");
    text(g, label, x + 26, 144, 26, "#a7a2b3");
    text(g, value, x + 26, 198, 46, c, { weight: 700 });
  });
  const scan = (t * 0.45) % 1.35;
  rows.forEach(([vendor, id, amount, status, c], i) => {
    const y = 246 + i * 88;
    const done = t > 3 || scan > (i + 0.6) / 4;
    box(g, 40, y, 1200, 76, 14, done && status !== "CLEAN" ? "#2b2028" : "#1b1924");
    text(g, vendor, 68, y + 49, 30, "#f2eff7", { weight: 600 });
    text(g, id, 470, y + 49, 28, "#a7a2b3", { font: MONO });
    text(g, amount, 890, y + 49, 30, "#f2eff7", { align: "right" });
    if (done) {
      box(g, 960, y + 16, 250, 44, 22, `${c}2e`);
      text(g, status, 1085, y + 47, 25, c, { weight: 700, align: "center" });
    }
  });
  if (scan < 1) {
    g.fillStyle = "rgba(45,212,191,.16)";
    g.fillRect(40, 246 + scan * 340 - 40, 1200, 40);
    g.fillStyle = "#2dd4bf";
    g.fillRect(40, 246 + scan * 340, 1200, 4);
  }
}

// A messy Word file settling into a printed page.
function typesetter(g, t) {
  const k = ease((t - 0.7) / 1.6);
  box(g, 60, 112, 440, 470, 16, "#1b1924");
  box(g, 88, 140, 100, 42, 8, "#2f62ad");
  text(g, "DOCX", 138, 170, 24, "#fff", { weight: 700, align: "center" });
  text(g, "chapter_03", 206, 171, 28, "#cfcad8", { font: MONO });
  [300, 150, 340, 220, 290, 120, 320, 190].forEach((w, i) =>
    box(g, 90 + (i % 3) * 26, 216 + i * 43, w, i % 2 ? 18 : 12, 6, i % 3 === 1 ? "#ff6a5c99" : "#57525f")
  );
  g.strokeStyle = "#b98aff";
  g.lineWidth = 8;
  g.lineCap = g.lineJoin = "round";
  const nudge = Math.sin(t * 4) * 8;
  g.beginPath();
  g.moveTo(552 + nudge, 346);
  g.lineTo(660 + nudge, 346);
  g.moveTo(628 + nudge, 314);
  g.lineTo(660 + nudge, 346);
  g.lineTo(628 + nudge, 378);
  g.stroke();
  box(g, 752, 98, 470, 488, 8, "#d9d2c2");
  box(g, 736, 110, 470, 488, 8, "#fbf8f1");
  text(g, "CHAPTER 3", 776, 164, 22, "#a3471f", { font: MONO });
  text(g, "Laws of Motion", 774, 226, 58, "#1d1b22", { font: "'Instrument Serif', serif", weight: 400 });
  for (let c = 0; c < 2; c++)
    for (let i = 0; i < 6; i++) box(g, 776 + c * 202, 262 + i * 26, (i === 5 ? 110 : 180) * Math.max(0.01, ease(k * 2.2 - i * 0.16 - c * 0.3)), 9, 4, "#c3bcac");
  text(g, "Q 3.4", 776, 464, 26, "#a3471f", { weight: 700 });
  text(g, "2 kg block, 10 N push", 856, 464, 26, "#1d1b22");
  ["A. 2 m/s²", "B. 5 m/s²", "C. 10 m/s²", "D. 20 m/s²"].forEach((o, i) =>
    text(g, o, 776 + (i % 2) * 202, 508 + (i >> 1) * 40, 26, i === 1 && k > 0.9 ? "#0f7a5c" : "#4a4652", { weight: i === 1 ? 700 : 500 })
  );
}

// Real results for "the matrx", as printed in the README.
function movies(g, t) {
  text(g, "Because you liked", 44, 150, 32, "#a7a2b3");
  text(g, "The Matrix (1999)", 336, 150, 34, "#fff", { weight: 700 });
  [
    ["Equilibrium", "2002", 0.785, "#ff6a5c", "#7d3cd6"],
    ["The Terminator", "1984", 0.759, "#2dd4bf", "#1e3c72"],
    ["Terminator 2", "1991", 0.738, "#f5a524", "#b23424"],
    ["Jurassic Park", "1993", 0.735, "#62c370", "#14532d"]
  ].forEach(([name, year, score, a, b], i) => {
    const k = ease(t / 0.9 - 0.6 - i * 0.25);
    const x = 40 + i * 304;
    const y = 186 + (1 - k) * 60;
    g.globalAlpha = k;
    const grad = g.createLinearGradient(x, y, x + 284, y + 310);
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    box(g, x, y, 284, 310, 18, grad);
    text(g, name, x + 24, y + 246, 32, "#fff", { weight: 700 });
    text(g, year, x + 24, y + 284, 26, "rgba(255,255,255,.8)");
    box(g, x, y + 336, 284, 14, 7, "#34303f");
    box(g, x, y + 336, 284 * score * k, 14, 7, "#ff6a5c");
    text(g, score.toFixed(3), x, y + 392, 30, "#f2eff7", { font: MONO });
    g.globalAlpha = 1;
  });
}

export const DEMOS = {
  faculty: { title: "Faculty Excellence Studio", cmd: "uvicorn app.main:app --port 8001", draw: faculty },
  finance: { title: "Financial Document Intelligence", cmd: "docker compose up", draw: finance },
  typesetter: { title: "Typesetter", cmd: "typeset doctor", draw: typesetter },
  movies: { title: "Movie Recommendation System", cmd: 'python -m movie_recommender similar "the matrx"', draw: movies }
};

// t is the number of seconds since this demo came on screen.
export function drawScreen(g, name, t) {
  const demo = DEMOS[name];
  g.fillStyle = "#100f17";
  g.fillRect(0, 0, SCREEN_W, SCREEN_H);
  g.fillStyle = "#1d1b27";
  g.fillRect(0, 0, SCREEN_W, 70);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
    g.beginPath();
    g.arc(42 + i * 34, 35, 10, 0, 7);
    g.fillStyle = c;
    g.fill();
  });
  text(g, demo.title, SCREEN_W / 2, 46, 30, "#e6e1ee", { weight: 600, align: "center" });
  demo.draw(g, t);

  g.fillStyle = "#08080d";
  g.fillRect(0, 626, SCREEN_W, 110);
  const typed = demo.cmd.slice(0, Math.floor(t * 26));
  text(g, "$", 44, 692, 33, "#2dd4bf", { font: MONO, weight: 700 });
  text(g, typed, 84, 692, 33, "#ffd08a", { font: MONO });
  if (t % 1 < 0.55) g.fillRect(88 + g.measureText(typed).width, 664, 16, 34);
}
