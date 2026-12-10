import React, { useEffect, useRef } from "react";
import { formatDate } from "../lib/jobs";
import { PinIcon } from "./Icons";

export default function JobDetailsDialog({ job, onClose }) {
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
