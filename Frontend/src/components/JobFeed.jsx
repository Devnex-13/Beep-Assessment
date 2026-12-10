import React from "react";
import JobCard from "./JobCard";
import { SearchIcon } from "./Icons";

export default function JobFeed({ error, jobs, loading, onViewJob, onClearFilters }) {
  if (error) {
    return (
      <div className="empty-state" role="alert">
        <h3>We couldn’t load the job feed</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (loading) {
    return <div className="feed-loading" role="status">Loading fresher roles…</div>;
  }

  if (jobs.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon"><SearchIcon /></span>
        <h3>No matching roles just yet</h3>
        <p>Try another search or choose a different city.</p>
        <button type="button" onClick={onClearFilters}>Clear filters</button>
      </div>
    );
  }

  return (
    <div className="job-list">
      {jobs.map((job) => <JobCard key={job.id} job={job} onView={onViewJob} />)}
    </div>
  );
}
