import React from "react";
import { formatDate } from "../lib/jobs";
import { PinIcon } from "./Icons";

export default function JobCard({ job, onView }) {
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
