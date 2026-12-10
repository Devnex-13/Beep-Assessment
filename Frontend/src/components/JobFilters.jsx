import React from "react";
import { PinIcon, SearchIcon } from "./Icons";

export default function JobFilters({ city, cities, count, onCityChange, onQueryChange, query }) {
  return (
    <>
      <div className="feed-heading">
        <div>
          <span className="section-kicker">THE FRESHER FEED</span>
          <h2 id="feed-title">Find your first role.</h2>
        </div>
        <span className="feed-count">{count} open roles</span>
      </div>
      <div className="filters" role="search">
        <label className="search-field">
          <SearchIcon />
          <span className="sr-only">Search jobs or companies</span>
          <input
            type="search"
            placeholder="Search role or company"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
          {query && (
            <button className="clear-search" type="button" onClick={() => onQueryChange("")} aria-label="Clear search">
              ×
            </button>
          )}
        </label>
        <label className="city-field">
          <PinIcon />
          <span className="sr-only">Filter by city</span>
          <select value={city} onChange={(event) => onCityChange(event.target.value)}>
            <option>All cities</option>
            {cities.map((cityName) => <option key={cityName}>{cityName}</option>)}
          </select>
        </label>
      </div>
    </>
  );
}
