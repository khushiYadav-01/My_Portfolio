import { useReveal } from "../useReveal";
import { spot } from "../spot";

// Newest first. `start` / `end` are [year, month]; leave `end` out for a current role.
const JOBS = [
  {
    role: "AI Intern",
    company: "Physics Wallah (PW)",
    mark: "PW",
    type: "Internship",
    place: "Noida, Uttar Pradesh, India",
    mode: "On-site",
    start: [2026, 9]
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
  const range = `${monthName(...job.start)} ${job.start[0]} – ${current ? "Present" : `${monthName(...job.end)} ${job.end[0]}`}`;

  return (
    <article className="glass spot tilt job reveal" onMouseMove={spot}>
      <div className="job-mark" aria-hidden="true"><span>{job.mark}</span></div>

      <div className="job-info">
        <h3>{job.role}</h3>
        <p className="job-company">{job.company}</p>
        <p className="job-meta">{job.type} · {job.mode} · {job.place}</p>
      </div>

      <div className="job-time">
        {current && <span className="job-now"><span className="pulse-dot" /> Working here now</span>}
        <p><b>{duration(months.length)}</b>{range}</p>
        <div className="job-months" aria-hidden="true">
          {months.slice(-12).map(({ y, m }, i, all) => (
            <span key={`${y}-${m}`} className={current && i === all.length - 1 ? "live" : ""} style={{ "--i": i }}>
              <i />
              {monthName(y, m)}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function Experience() {
  const ref = useReveal();

  return (
    <section id="experience" ref={ref}>
      <div className="section-head">
        <div className="reveal">
          <div className="eyebrow">Work experience</div>
          <h2 className="section-title">
            Where I'm putting it <span className="serif grad-text">to work.</span>
          </h2>
        </div>
      </div>
      <div className="jobs">
        {JOBS.map((j) => <Job key={j.company + j.start} job={j} />)}
      </div>
    </section>
  );
}
