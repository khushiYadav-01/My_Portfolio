import { useState } from "react";
import { useReveal } from "../useReveal";
import Globe from "./Globe";
import { ArrowRight, Mail, LinkedIn, GitHub } from "../icons";

export default function Contact() {
  const ref = useReveal();
  const [form, setForm] = useState({ name: "", email: "", message: "", company: "" });
  const [status, setStatus] = useState(null); // null | "sending" | "sent" | "error"
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setStatus("sent");
      setForm({ name: "", email: "", message: "", company: "" });
    } catch (err) {
      setErrorMsg(err.message);
      setStatus("error");
    }
  };

  return (
    <section id="contact" ref={ref}>
      <Globe sent={status === "sent"} />
      <div className="glass contact-panel reveal">
        <div>
          <div className="eyebrow">Get in touch</div>
          <h2 className="contact-head">
            Building something with <span className="serif grad-text">AI</span> in it? Let's talk.
          </h2>
          <p className="contact-sub">
            Whether it's a role, a collaboration or just an interesting problem — my inbox is open.
            I usually reply within a day.
          </p>
          <a href="mailto:heyitskhushi.yadav@gmail.com" className="email-link">
            <Mail /> heyitskhushi.yadav@gmail.com
          </a>
          <div className="social-row">
            <a href="https://www.linkedin.com/in/khushi-yadav-891481327/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedIn /></a>
            <a href="https://github.com/khushiYadav-01" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GitHub /></a>
            <a href="mailto:heyitskhushi.yadav@gmail.com" aria-label="Email"><Mail /></a>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="field">
            <input id="f-name" type="text" name="name" placeholder=" " value={form.name} onChange={handleChange} required />
            <label htmlFor="f-name">Your name</label>
          </div>
          <div className="field">
            <input id="f-email" type="email" name="email" placeholder=" " value={form.email} onChange={handleChange} required />
            <label htmlFor="f-email">Your email</label>
          </div>
          <div className="field">
            <textarea id="f-msg" name="message" placeholder=" " value={form.message} onChange={handleChange} required></textarea>
            <label htmlFor="f-msg">What are you building?</label>
          </div>
          {/* honeypot: hidden from people, bots fill it in */}
          <input
            type="text"
            name="company"
            value={form.company}
            onChange={handleChange}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
          />
          <div className="form-foot">
            <button type="submit" className="btn primary" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send message"} <ArrowRight />
            </button>
            {status === "sent" && <span className="form-status">✓ Message sent — I'll get back to you soon.</span>}
            {status === "error" && (
              <span className="form-status err">{errorMsg || "Something went wrong."} You can also use the email link.</span>
            )}
          </div>
        </form>
      </div>

      <footer>
        <span>© 2026 Khushi Yadav · Designed &amp; built with care.</span>
        <a href="#home">Back to top ↑</a>
      </footer>
    </section>
  );
}
