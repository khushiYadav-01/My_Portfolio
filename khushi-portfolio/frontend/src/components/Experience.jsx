import { useReveal } from "../useReveal";
import { spot } from "../spot";

// Newest first. `start` / `end` are [year, month]; leave `end` out for a current role.
const JOBS = [
  {
    role: "AI Intern",
    company: "Physics Wallah (PW)",
    mark: ["P", "W"],
    meta: ["Internship", "On-site", "Noida, Uttar Pradesh"],
    start: [2026, 9],
    points: [
      "Building Faculty Excellence Studio, which compares a teacher's recorded lectures with top-faculty playbooks and writes a personal training plan.",
      "Transcribing lectures with Deepgram, then having Gemini read the full transcript alongside sampled board frames.",
      "Keeping every insight traceable: quotes, timestamps and watch links come from the stored transcript, never from the model.",
      "Cutting AI cost by reusing saved analyses, so only new lectures need fresh Gemini calls."
    ]
  }
];

const monthName = (y, m) => new Date(y, m - 1, 1).toLocaleString("en", { month: "short" });

// Every month worked, counting both the first and the current one.
function monthsOf({ start, end }) {
  const now = new Date();
  const [ey, em] = end || [now.getFullYear(), now.getMonth() + 1];
  const total = Math.max(1, (ey - start[0]) * 12 + em - start[1] + 1);
  return Array.from({ length: total }, (_, i) => {
    const d = new Date(start[0], start[1] - 1 + i, 1);
    return { y: d.getFullYear(), m: d.getMonth() + 1 };
  });
}

function duration(n) {
  const y = Math.floor(n / 12);
  const m = n % 12;
  return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo${m > 1 ? "s" : ""}`].filter(Boolean).join(" ");
}

function Job({ job }) {
  const months = monthsOf(job);
  const current = !job.end;

  return (
    <li className="tl-item reveal">
      <article className="glass spot tl-card" onMouseMove={spot}>
        <h3>{job.role}</h3>
        <p className="tl-company">{job.company}</p>
        <p className="tl-meta">{job.meta.join(" · ")}</p>
        <ul>
          {job.points.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </article>

      <div className="tl-node" aria-hidden="true">
        <span>{job.mark[0]}<i>{job.mark[1]}</i></span>
      </div>

      <div className="tl-date">
        <b>{monthName(...job.start)} {job.start[0]} – {current ? "Present" : `${monthName(...job.end)} ${job.end[0]}`}</b>
        <p>{duration(months.length)}</p>
        <div className="job-months" aria-hidden="true">
          {months.slice(-12).map(({ y, m }, i, all) => (
            <span key={`${y}-${m}`} className={current && i === all.length - 1 ? "live" : ""} style={{ "--i": i }}>
              <i />
              {monthName(y, m)}
            </span>
          ))}
        </div>
        {current && <span className="job-now"><span className="pulse-dot" /> Working here now</span>}
      </div>
    </li>
  );
}

export default function Experience() {
  const ref = useReveal();

  return (
    <section id="experience" ref={ref}>
      <div className="tl-head reveal">
        <div className="eyebrow">What I have done so far</div>
        <h2 className="section-title">Work <span className="serif grad-text">experience.</span></h2>
      </div>
      <ol className="tl">
        {JOBS.map((j) => <Job key={j.company + j.start} job={j} />)}
      </ol>
    </section>
  );
}
