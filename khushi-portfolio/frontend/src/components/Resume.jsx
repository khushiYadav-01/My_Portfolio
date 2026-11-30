import { useReveal } from "../useReveal";
import { spot } from "../spot";
import { Play, Download } from "../icons";

export default function Resume() {
  const ref = useReveal();

  return (
    <section id="resume" ref={ref}>
      <div className="section-head">
        <div className="reveal">
          <div className="eyebrow">Résumé</div>
          <h2 className="section-title">
            Two ways to get the <span className="serif grad-text">full picture.</span>
          </h2>
        </div>
      </div>

      <div className="resume-grid">
        <article className="glass spot resume-card reveal" onMouseMove={spot}>
          <div className="frame">
            <div>
              <div className="play-btn"><Play /></div>
              video_resume.mp4 · 3:00
            </div>
          </div>
          <h3>Watch the video résumé</h3>
          <p>A three-minute walkthrough of what I build and why, in my own words.</p>
          <a href="#" className="btn ghost">Play video</a>
        </article>

        <article className="glass spot resume-card reveal" style={{ "--d": "0.1s" }} onMouseMove={spot}>
          <div className="frame">
            <div style={{ width: "100%" }}>
              <div className="doc-lines"><i /><i /><i /><i /><i /></div>
              Khushi_Yadav_Resume.pdf
            </div>
          </div>
          <h3>Read the one-page résumé</h3>
          <p>The traditional one-pager — roles, stack, and results, no fluff.</p>
          <a href="/Khushi_Yadav_Resume.pdf" download className="btn primary">
            Download PDF <Download />
          </a>
        </article>
      </div>
    </section>
  );
}
