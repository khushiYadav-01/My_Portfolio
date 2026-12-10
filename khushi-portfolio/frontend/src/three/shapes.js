// Point clouds for the hero. Each builder returns n xyz points within about ±1.7.
const rnd = (a = 1, b = -a) => b + Math.random() * (a - b);

function fill(n, pick) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) out.set(pick(i, n), i * 3);
  return out;
}

function onSphere(r) {
  const u = rnd();
  const a = rnd(Math.PI);
  const s = Math.sqrt(1 - u * u);
  return [r * s * Math.cos(a), r * u, r * s * Math.sin(a)];
}

// The KY monogram, sampled from text drawn on an offscreen canvas.
function monogram(n) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 200;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.font = "800 190px Inter, system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("KY", 160, 108);
  const { data } = g.getImageData(0, 0, 320, 200);
  const px = [];
  for (let y = 0; y < 200; y++) for (let x = 0; x < 320; x++) if (data[(y * 320 + x) * 4 + 3] > 128) px.push([x, y]);
  return fill(n, () => {
    const [x, y] = px[(Math.random() * px.length) | 0];
    return [(x + Math.random() - 160) / 88, (100 - y - Math.random()) / 88, rnd(0.22)];
  });
}

// A layered neural network: nodes plus the connections between them.
function network(n) {
  const layers = [4, 6, 6, 3].map((count, l) =>
    Array.from({ length: count }, (_, i) => [-1.5 + l, (i - (count - 1) / 2) * 0.52, Math.sin(i * 2.1 + l) * 0.45])
  );
  const nodes = layers.flat();
  const edges = [];
  for (let l = 0; l < layers.length - 1; l++) for (const a of layers[l]) for (const b of layers[l + 1]) edges.push([a, b]);
  return fill(n, (i) => {
    if (i < n * 0.5) {
      const p = nodes[i % nodes.length];
      const s = onSphere(0.13);
      return [p[0] + s[0], p[1] + s[1], p[2] + s[2]];
    }
    const [a, b] = edges[i % edges.length];
    const t = Math.random();
    return [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t + rnd(0.006));
  });
}

// Three floating pages with a heading and lines of text.
function pages(n) {
  const widths = [0.5, 0, 0.95, 0.88, 0.94, 0.6, 0, 0.92, 0.85, 0.4];
  return fill(n, (i) => {
    const page = i % 5 < 3 ? 0 : (i % 5) - 2; // the front page gets most of the points
    const r = Math.random();
    let x;
    let y;
    if (r < 0.3) {
      const t = rnd();
      const side = (Math.random() * 4) | 0;
      x = side < 2 ? t * 0.95 : side === 2 ? -0.95 : 0.95;
      y = side < 2 ? (side ? 1.3 : -1.3) : t * 1.3;
    } else if (r < 0.4) {
      x = rnd(0.95);
      y = rnd(1.3);
    } else {
      let row = (Math.random() * widths.length) | 0;
      if (!widths[row]) row = 0;
      x = -0.75 + Math.random() * 1.5 * widths[row];
      y = 1.02 - row * 0.225 + rnd(row ? 0.028 : 0.06);
    }
    return [x - 0.25 + page * 0.3, y - 0.15 + page * 0.18, 0.45 - page * 0.5];
  });
}

// A play button inside a circular audio waveform.
function media(n) {
  const bars = 72;
  return fill(n, (i) => {
    if (i < n * 0.32) {
      let u = Math.random();
      let v = Math.random();
      if (u + v > 1) [u, v] = [1 - u, 1 - v];
      return [-0.36 + u * 0.95, 0.58 - u * 0.58 - v * 1.16, rnd(0.14)];
    }
    if (i < n * 0.45) {
      const a = rnd(Math.PI);
      return [Math.cos(a) * 0.98, Math.sin(a) * 0.98, rnd(0.02)];
    }
    const b = i % bars;
    const a = (b / bars) * Math.PI * 2;
    const len = 0.12 + 0.5 * Math.abs(Math.sin(b * 0.7) * Math.cos(b * 0.31));
    const r = 1.1 + Math.random() * len;
    return [Math.cos(a) * r + rnd(0.012), Math.sin(a) * r + rnd(0.012), rnd(0.05)];
  });
}

// Data, API and interface layers stacked on top of each other.
function stack(n) {
  const tilt = 0.5;
  return fill(n, (i) => {
    const layer = i % 3;
    let x = rnd(1.15);
    let z = rnd(1.15);
    let y = (layer - 1) * 0.85;
    const r = Math.random();
    if (r < 0.5) {
      if (Math.random() < 0.5) x = Math.sign(x) * 1.15;
      else z = Math.sign(z) * 1.15;
      y += rnd(0.09);
    } else if (r < 0.8) {
      x = Math.round(x * 4) / 4;
    } else if (r < 0.9) {
      x = Math.sign(x) * 0.9; // pillars linking the layers
      z = Math.sign(z) * 0.9;
      y = rnd(0.85);
    }
    const a = Math.PI / 4;
    const rx = x * Math.cos(a) - z * Math.sin(a);
    const rz = x * Math.sin(a) + z * Math.cos(a);
    return [rx, y * Math.cos(tilt) - rz * Math.sin(tilt), y * Math.sin(tilt) + rz * Math.cos(tilt)];
  });
}

export const SHAPES = { monogram, network, pages, media, stack };
