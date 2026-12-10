import { useEffect, useRef } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Expertise from "./components/Expertise";
import Toolkit from "./components/Toolkit";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Resume from "./components/Resume";
import Contact from "./components/Contact";

export default function App() {
  const glow = useRef(null);

  useEffect(() => {
    const move = (e) => {
      if (glow.current) glow.current.style.transform = `translate(${e.clientX - 260}px, ${e.clientY - 260}px)`;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <>
      <div className="cursor-glow" ref={glow} style={{ transform: "translate(-999px,-999px)" }} />
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Expertise />
        <Toolkit />
        <About />
        <Experience />
        <Projects />
        <Resume />
        <Contact />
      </main>
    </>
  );
}
