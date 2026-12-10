import React, { useEffect, useMemo, useState } from "react";
import Hero from "./components/Hero";
import JobDetailsDialog from "./components/JobDetailsDialog";
import JobFeed from "./components/JobFeed";
import JobFilters from "./components/JobFilters";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import { getUniqueFresherJobs } from "./lib/jobs";

export default function App() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All cities");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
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
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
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

  function clearFilters() {
    setQuery("");
    setCity("All cities");
  }

  return (
    <div className="app-shell">
      <SiteHeader />
      <main>
        <Hero />
        <section className="feed-section" aria-labelledby="feed-title">
          <JobFilters
            city={city}
            cities={cities}
            count={visibleJobs.length}
            onCityChange={setCity}
            onQueryChange={setQuery}
            query={query}
          />
          <JobFeed
            error={feedError}
            jobs={visibleJobs}
            loading={loading}
            onClearFilters={clearFilters}
            onViewJob={setSelectedJob}
          />
        </section>
      </main>
      <SiteFooter />
      {selectedJob && (
        <JobDetailsDialog job={selectedJob} onClose={() => setSelectedJob(null)} />
      )}
    </div>
  );
}
