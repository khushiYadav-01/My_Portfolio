import { useEffect, useRef, useState } from "react";
import { GitHub, LinkedIn, Mail } from "../icons";

const LINKS = [
  { icon: Mail, label: "Email", text: "heyitskhushi.yadav@gmail.com", href: "mailto:heyitskhushi.yadav@gmail.com" },
  { icon: LinkedIn, label: "LinkedIn", text: "Khushi Yadav", href: "https://www.linkedin.com/in/khushi-yadav-891481327/" },
  { icon: GitHub, label: "GitHub", text: "khushiYadav-01", href: "https://github.com/khushiYadav-01" }
];

const ROPE = 9; // points in the strap; the card's centre of mass is one more after them
const CLIP = 34; // px between the end of the strap and the top of the card
const STEP = 1 / 120;
const GRAVITY = 3000;

const FlipIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 11a8 8 0 0 1 14-4.5L20 8M20 4v4h-4M20 13a8 8 0 0 1-14 4.5L4 16M4 20v-4h4" />
  </svg>
);

// An ID card on a lanyard that keeps swinging while `moving`. Drag it to swing it, click it to turn it over.
export default function Badge({ moving }) {
  const host = useRef(null);
  const card = useRef(null);
  const shadow = useRef(null);
  const strap = useRef(null);
  const sim = useRef(null);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = card.current;
    const pts = [];
    const s = { flip: 0, turn: 0, spin: 0, drag: null, time: 0, moving: false, held: false, wind: 0 };
    let cw = 0;
    let lengths = [];
    let raf = 0;
    let last = 0;
    let carry = 0;
    let calm = 0;
    let visible = true;

    const layout = () => {
      const w = host.current.clientWidth;
      cw = el.offsetWidth;
      const rope = 30 + Math.max(120, Math.min(190, window.innerHeight * 0.195));
      const seg = rope / (ROPE - 1);
      lengths = [...Array(ROPE - 1).fill(seg), CLIP + el.offsetHeight * 0.5];
      const swing = pts.length || still ? 0 : 1; // the first time, it swings into view
      let y = -30;
      for (let i = 0; i <= ROPE; i++) {
        const k = i / ROPE;
        const x = w / 2 + swing * k * 260;
        pts[i] = { x, y: y - swing * k * 190, px: x, py: y - swing * k * 190 };
        y += lengths[i] || 0;
      }
    };

    const step = () => {
      s.time += STEP;
      // The wind drops while the cursor or focus is on the card, so its links are easy to hit.
      s.wind += ((s.moving && !s.held ? 1 : 0) - s.wind) * STEP * 2;
      const breeze = s.wind * (Math.sin(s.time * 1.3) * 330 + Math.sin(s.time * 2.1) * 70);
      for (let i = 1; i <= ROPE; i++) {
        const p = pts[i];
        if (i === ROPE && s.drag) {
          p.px = p.x;
          p.py = p.y;
          p.x += (s.drag.x - p.x) * 0.22;
          p.y += (s.drag.y - p.y) * 0.22;
          continue;
        }
        const vx = (p.x - p.px) * 0.993;
        const vy = (p.y - p.py) * 0.993;
        p.px = p.x;
        p.py = p.y;
        p.x += vx + breeze * STEP * STEP;
        p.y += vy + GRAVITY * STEP * STEP;
      }
      for (let n = 0; n < 24; n++)
        for (let i = 0; i < ROPE; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const wa = i === 0 ? 0 : 1;
          const wb = i + 1 < ROPE ? 1 : s.drag ? 0 : 0.2; // the card is heavier than the strap
          const k = (d - lengths[i]) / d / (wa + wb);
          a.x += dx * k * wa;
          a.y += dy * k * wa;
          b.x -= dx * k * wb;
          b.y -= dy * k * wb;
        }
      const speed = (pts[ROPE].x - pts[ROPE].px) / STEP;
      const goal = s.flip + s.wind * Math.sin(s.time * 0.8) * 16 + Math.max(-38, Math.min(38, speed * 0.035));
      s.spin += ((goal - s.turn) * 75 - s.spin * 8) * STEP;
      s.turn += s.spin * STEP;
      calm = !s.drag && Math.abs(speed) < 1 && Math.abs(s.spin) < 0.5 && Math.abs(s.flip - s.turn) < 0.2 ? calm + 1 : 0;
    };

    const draw = () => {
      const hook = pts[ROPE - 1];
      const mass = pts[ROPE];
      const tilt = (Math.atan2(hook.x - mass.x, mass.y - hook.y) * 180) / Math.PI;
      const at = (x, y) => `translate(${(hook.x - cw / 2 + x).toFixed(2)}px,${(hook.y + CLIP + y).toFixed(2)}px) rotate(${tilt.toFixed(3)}deg)`;
      el.style.transform = `${at(0, 0)} perspective(1100px) rotateY(${s.turn.toFixed(2)}deg)`;
      shadow.current.style.transform = `${at(26, 30)} scaleX(${Math.max(0.1, Math.abs(Math.cos((s.turn * Math.PI) / 180))).toFixed(3)})`;
      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < ROPE - 1; i++) {
        const p = pts[i];
        const q = pts[i + 1];
        const end = i === ROPE - 2;
        d += `Q${p.x.toFixed(1)} ${p.y.toFixed(1)} ${(end ? q.x : (p.x + q.x) / 2).toFixed(1)} ${(end ? q.y : (p.y + q.y) / 2).toFixed(1)}`;
      }
      strap.current.setAttribute("d", d);
    };

    const frame = (now) => {
      carry += Math.min((now - last) / 1000, 0.04);
      last = now;
      while (carry >= STEP) {
        step();
        carry -= STEP;
      }
      draw();
      raf = visible && !(!s.moving && calm > 60) ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => {
      if (raf || !visible) return;
      calm = 0;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    layout();
    draw();
    el.style.opacity = shadow.current.style.opacity = 1;
    sim.current = {
      turnTo(side) {
        s.flip = side ? 180 : 0;
        wake();
      },
      swing(on) {
        s.moving = on;
        wake();
      }
    };
    const hold = () => {
      s.held = el.matches(":hover") || !!el.querySelector(":focus-visible");
    };
    const holdOn = ["pointerenter", "pointerleave", "focusin", "focusout"];
    holdOn.forEach((n) => el.addEventListener(n, hold));

    let press = null;
    let moved = false;
    const down = (e) => {
      if (e.button) return;
      press = { x: e.clientX, y: e.clientY, dx: pts[ROPE].x - e.clientX, dy: pts[ROPE].y - e.clientY };
      moved = false;
    };
    const move = (e) => {
      if (!press) return;
      if (!moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6) return;
      if (!moved) el.setPointerCapture(e.pointerId);
      moved = true;
      // never further than the strap can reach
      let x = e.clientX + press.dx - pts[0].x;
      let y = e.clientY + press.dy - pts[0].y;
      const reach = lengths.reduce((a, b) => a + b, 0) * 0.995;
      const k = Math.min(1, reach / (Math.hypot(x, y) || 1));
      s.drag = { x: pts[0].x + x * k, y: pts[0].y + y * k };
      wake();
    };
    const up = () => {
      press = null;
      s.drag = null;
    };
    const click = (e) => {
      if (moved) {
        e.preventDefault(); // the end of a drag is not a click on a link
        moved = false;
      } else if (!e.target.closest("a")) setFlipped((f) => !f);
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("click", click);

    const ro = new ResizeObserver(() => {
      layout();
      draw();
      wake();
    });
    ro.observe(host.current);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    io.observe(el);
    wake();

    return () => {
      cancelAnimationFrame(raf);
      visible = false;
      ro.disconnect();
      io.disconnect();
      holdOn.forEach((n) => el.removeEventListener(n, hold));
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click);
    };
  }, []);

  useEffect(() => sim.current?.turnTo(flipped), [flipped]);
  useEffect(() => sim.current?.swing(moving), [moving]);

  return (
    <div className="badge" ref={host}>
      <div className="badge-shadow" ref={shadow} aria-hidden="true" />
      <svg className="badge-strap" aria-hidden="true">
        <path id="strap" ref={strap} />
        <use href="#strap" className="edge" />
        <text dy="3.5" textAnchor="end"><textPath href="#strap" startOffset="92%">KY</textPath></text>
      </svg>

      <div className="badge-card" ref={card}>
        <span className="badge-clip" aria-hidden="true" />
        <div className="badge-face" inert={flipped ? "" : undefined}>
          <span className="badge-slot" aria-hidden="true" />
          <img src="/khushi-yadav.jpg" alt="Khushi Yadav" width="756" height="756" draggable="false" />
          <div className="badge-foot">
            <div>
              <strong>Khushi Yadav</strong>
              <span>AI Engineer</span>
            </div>
            <button type="button" aria-label="Turn the card over for contact details"><FlipIcon /></button>
          </div>
        </div>

        <div className="badge-face back" inert={flipped ? undefined : ""}>
          <span className="badge-slot" aria-hidden="true" />
          <strong className="badge-hello">Let's talk</strong>
          <ul>
            {LINKS.map(({ icon: Icon, label, text, href }) => (
              <li key={label}>
                <a href={href} draggable="false" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <Icon />
                  <span><small>{label}</small>{text}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="badge-foot">
            <div className="badge-qr">
              <img src="/linkedin-qr.svg" alt="QR code for Khushi's LinkedIn profile" draggable="false" />
              <span>Scan for<br />LinkedIn</span>
            </div>
            <button type="button" aria-label="Turn the card back to the photo"><FlipIcon /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
