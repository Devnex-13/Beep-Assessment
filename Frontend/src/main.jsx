import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const CITY_ALIASES = {
  bangalore: "Bengaluru",
  gurgaon: "Gurugram",
  delhi: "New Delhi",
  "navi mumbai": "Mumbai",
};

function normalizeCity(city) {
  const normalizedCity = city.trim().toLocaleLowerCase();
  return CITY_ALIASES[normalizedCity] ?? normalizedCity.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function isFresher(job) {
  const experience = job.experience.toLocaleLowerCase();
  if (experience.includes("fresher") || experience.includes("intern")) return true;

  const years = experience.match(/\d+/g)?.map(Number) ?? [];
  return years.length > 0 && Math.min(...years) <= 1;
}

function getUniqueFresherJobs(sourceJobs) {
  const seen = new Set();

  return sourceJobs
    .filter(isFresher)
    .map((job) => ({ ...job, city: normalizeCity(job.city) }))
    .filter((job) => {
      const key = [job.company, job.title, job.city]
        .map((value) => value.trim().toLocaleLowerCase())
        .join("|");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.posted_on.localeCompare(a.posted_on));
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function BriefcaseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="7" width="18" height="14" rx="3" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function JobCard({ job, onView }) {
  const initials = job.company
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <article className="job-card">
      <div className="company-mark" aria-hidden="true">{initials}</div>
      <div className="job-content">
        <div className="job-heading">
          <div>
            <p className="company-name">{job.company}</p>
            <h2>{job.title}</h2>
          </div>
          <span className="experience-tag">{job.experience}</span>
        </div>
        <div className="job-meta">
          <span className="job-city"><PinIcon />{job.city}</span>
          <span className="posted-date">Posted {formatDate(job.posted_on)}</span>
        </div>
      </div>
      <button className="apply-link" type="button" onClick={() => onView(job)}>
        View job <span aria-hidden="true">↗</span>
      </button>
    </article>
  );
}

function JobDetailsDialog({ job, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      className="job-dialog"
      ref={dialogRef}
      aria-labelledby="job-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="dialog-content">
        <button className="dialog-close" type="button" onClick={() => dialogRef.current?.close()} aria-label="Close job details">
          ×
        </button>
        <span className="dialog-kicker">JOB DETAILS</span>
        <h2 id="job-dialog-title">{job.title}</h2>
        <p className="dialog-company">{job.company}</p>
        <div className="dialog-tags">
          <span><PinIcon />{job.city}</span>
          <span>{job.experience}</span>
        </div>
        <div className="dialog-divider" />
        <dl className="job-facts">
          <div>
            <dt>Experience</dt>
            <dd>{job.experience}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{job.city}</dd>
          </div>
          <div>
            <dt>Posted</dt>
            <dd>{formatDate(job.posted_on)}</dd>
          </div>
          <div>
            <dt>Job reference</dt>
            <dd>{job.id}</dd>
          </div>
        </dl>
        <p className="dialog-note">Continue to the original listing to read the full description and application requirements.</p>
        <a className="apply-now-button" href={job.url} target="_blank" rel="noreferrer">
          Apply now <span aria-hidden="true">↗</span>
        </a>
      </div>
    </dialog>
  );
}

function App() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All cities");
  const [jobs, setJobs] = useState([]);
  const [feedError, setFeedError] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}jobs.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load jobs (${response.status}).`);
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("The jobs feed has an invalid format.");
        if (!cancelled) setJobs(data);
      })
      .catch((error) => {
        if (!cancelled) setFeedError(error.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const fresherJobs = useMemo(() => getUniqueFresherJobs(jobs), [jobs]);
  const cities = useMemo(
    () => [...new Set(fresherJobs.map((job) => job.city))].sort((a, b) => a.localeCompare(b)),
    [fresherJobs],
  );
  const visibleJobs = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return fresherJobs.filter((job) => {
      const matchesCity = city === "All cities" || job.city === city;
      const matchesQuery =
        !normalizedQuery ||
        job.title.toLocaleLowerCase().includes(normalizedQuery) ||
        job.company.toLocaleLowerCase().includes(normalizedQuery);
      return matchesCity && matchesQuery;
    });
  }, [city, fresherJobs, query]);

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Beep Jobs home">
          <span className="brand-mark"><BriefcaseIcon /></span>
          <span>beep<span className="brand-dot">.</span></span>
        </a>
        <span className="header-note">Your next chapter starts here</span>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> MADE FOR YOUR FIRST MOVE</span>
            <h1>Good work.<br /><span>Fresh start.</span></h1>
            <p>Real opportunities for the next generation. Find a role that’s ready for you.</p>
          </div>
          <div className="hero-stamp" aria-hidden="true">
            <span>YOUR</span>
            <strong>START</strong>
            <span>IS HERE <span className="stamp-arrow">↘</span></span>
          </div>
          <div className="hero-scribble" aria-hidden="true">✳</div>
        </section>

        <section className="feed-section" aria-labelledby="feed-title">
          <div className="feed-heading">
            <div>
              <span className="section-kicker">THE FRESHER FEED</span>
              <h2 id="feed-title">Find your first role.</h2>
            </div>
            <span className="feed-count">{visibleJobs.length} open roles</span>
          </div>

          <div className="filters" role="search">
            <label className="search-field">
              <SearchIcon />
              <span className="sr-only">Search jobs or companies</span>
              <input
                type="search"
                placeholder="Search role or company"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button className="clear-search" type="button" onClick={() => setQuery("")} aria-label="Clear search">
                  ×
                </button>
              )}
            </label>
            <label className="city-field">
              <PinIcon />
              <span className="sr-only">Filter by city</span>
              <select value={city} onChange={(event) => setCity(event.target.value)}>
                <option>All cities</option>
                {cities.map((cityName) => <option key={cityName}>{cityName}</option>)}
              </select>
            </label>
          </div>

          {feedError ? (
            <div className="empty-state" role="alert">
              <h3>We couldn’t load the job feed</h3>
              <p>{feedError}</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="feed-loading" role="status">Loading fresher roles…</div>
          ) : visibleJobs.length > 0 ? (
            <div className="job-list">
              {visibleJobs.map((job) => (
                <JobCard key={job.id} job={job} onView={setSelectedJob} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon"><SearchIcon /></span>
              <h3>No matching roles just yet</h3>
              <p>Try another search or choose a different city.</p>
              <button type="button" onClick={() => { setQuery(""); setCity("All cities"); }}>
                Clear filters
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#">beep<span className="brand-dot">.</span></a>
        <span>Small steps. Big beginnings.</span>
        <span className="footer-note">Made for what’s next <span aria-hidden="true">✳</span></span>
      </footer>
      {selectedJob && <JobDetailsDialog job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
