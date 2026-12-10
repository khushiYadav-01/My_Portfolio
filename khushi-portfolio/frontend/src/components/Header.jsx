import { useEffect, useRef, useState } from "react";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#expertise", label: "Expertise" },
  { href: "#toolkit", label: "Toolkit" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#resume", label: "Résumé" }
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef(null);

  useEffect(() => {
    const sections = document.querySelectorAll("section[id]");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="progress" ref={bar} style={{ transform: "scaleX(0)" }} />
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <a href="#home" className="logo" aria-label="Khushi Yadav — home">
          <span className="logo-mark">KY</span>
          Khushi Yadav
        </a>
        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className={active === link.href.slice(1) ? "active" : ""}>
              {link.label}
            </a>
          ))}
        </nav>
        <a href="#contact" className="btn primary nav-cta">Let's talk</a>
        <button
          className={`menu-btn ${menuOpen ? "open" : ""}`}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </header>

      <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
        {[...LINKS, { href: "#contact", label: "Contact" }].map((link, i) => (
          <a key={link.href} href={link.href} onClick={closeMenu} style={{ transitionDelay: menuOpen ? `${0.05 * i + 0.1}s` : "0s" }}>
            {link.label}
          </a>
        ))}
        <span className="tag">KHUSHI YADAV · AI ENGINEER</span>
      </div>
    </>
  );
}
