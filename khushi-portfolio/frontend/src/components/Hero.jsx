import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "../icons";
import Badge from "./Badge";

// The big name: letters lift off the page as the cursor comes near.
function BigName() {
  const ref = useRef(null);

  useEffect(() => {
    const letters = [...ref.current.querySelectorAll("i")];
    let raf = 0;
    let x = 0;
    let y = 0;
    const update = () => {
      raf = 0;
      letters.forEach((l) => {
        const r = l.parentElement.getBoundingClientRect(); // the wrapper stays put while the letter lifts
        const d = Math.hypot(x - r.left - r.width / 2, (y - r.top - r.height / 2) * 0.8);
        l.style.setProperty("--p", Math.max(0, 1 - d / (window.innerWidth * 0.14)).toFixed(3));
      });
    };
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      raf ||= requestAnimationFrame(update);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <h1 className="big-name" ref={ref} aria-label="Khushi Yadav">
      {["Khushi", "Yadav"].map((word) => (
        <span key={word} className="big-word" aria-hidden="true">
          {[...word].map((c, i) => <span key={i}><i>{c}</i></span>)}
        </span>
      ))}
    </h1>
  );
}

// The card swings for everyone, so there is always a button to stop it.
function startsMoving() {
  try {
    return localStorage.getItem("badge-motion") !== "off";
  } catch {
    return true; // storage blocked
  }
}

export default function Hero() {
  const [moving, setMoving] = useState(startsMoving);

  const toggleMotion = () => {
    setMoving(!moving);
    try {
      localStorage.setItem("badge-motion", moving ? "off" : "on");
    } catch {
      /* storage blocked */
    }
  };

  return (
    <section id="home">
      <div className="hero-top">
        <div className="hero-intro load" style={{ "--d": "0.1s" }}>
          <div className="hero-status">
            <div className="status-pill">
              <span className="pulse-dot"></span>
              <span><b>Open to opportunities</b> · Bengaluru, India</span>
            </div>
            <button type="button" className="hero-motion" onClick={toggleMotion} aria-label={moving ? "Stop the ID card swinging" : "Let the ID card swing"}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={moving ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
              </svg>
            </button>
          </div>
        </div>

        <div className="hero-side load" style={{ "--d": "0.2s" }}>
          <p>
            I build machine learning systems end to end — from the first messy notebook cell to the
            model quietly doing its job in production.
          </p>
          <div className="btn-row">
            <a href="#projects" className="btn primary">
              View my work <ArrowRight />
            </a>
            <a href="#contact" className="btn ghost">
              Get in touch
            </a>
          </div>
        </div>
      </div>

      <BigName />
      <Badge moving={moving} />
    </section>
  );
}
