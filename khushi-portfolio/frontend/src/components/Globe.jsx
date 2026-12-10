import { useEffect, useRef, useState } from "react";

const clock = () =>
  new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });

// Dotted globe above the contact form. `sent` going true fires all the signals at once.
export default function Globe({ sent }) {
  const host = useRef(null);
  const label = useRef(null);
  const globe = useRef(null);
  const [time, setTime] = useState(clock);

  useEffect(() => {
    const t = setInterval(() => setTime(clock()), 15000);
    return () => clearInterval(t);
  }, []);

  // three.js is only fetched once the visitor gets near this section.
  useEffect(() => {
    let cancelled = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        import("../three/globe")
          .then(({ mountGlobe }) => {
            if (cancelled) return;
            globe.current = mountGlobe(host.current, (x, y, visible) => {
              if (!label.current) return;
              label.current.style.transform = `translate(${x}px,${y}px)`;
              label.current.style.opacity = visible ? 1 : 0;
            });
          })
          .catch(() => {}); // no WebGL: the form works without the globe
      },
      { rootMargin: "600px" }
    );
    io.observe(host.current);
    return () => {
      cancelled = true;
      io.disconnect();
      globe.current?.dispose();
      globe.current = null;
    };
  }, []);

  useEffect(() => {
    if (sent) globe.current?.celebrate();
  }, [sent]);

  return (
    <div className="globe" aria-hidden="true">
      <div className="globe-stage" ref={host} />
      <div className="globe-label" ref={label} style={{ opacity: 0 }}>
        <span><b>Bengaluru</b> {time}</span>
      </div>
    </div>
  );
}
