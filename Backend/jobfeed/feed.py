"""Tiny job feed for freshers. Read data/jobs.json, clean it, and filter it."""
import json
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

CITY_ALIASES = {"bangalore": "Bengaluru", "gurgaon": "Gurugram", "delhi": "New Delhi", "navi mumbai": "Mumbai"}


def load(path="data/jobs.json"):
    data_path = Path(path)
    if data_path == Path("data/jobs.json") and not data_path.exists():
        data_path = Path(__file__).resolve().parents[1] / data_path
    with data_path.open() as f:
        return json.load(f)


def normalize_city(city):
    c = city.strip()
    return CITY_ALIASES.get(c.casefold(), c.title())


def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    e = experience.lower()
    if "fresher" in e or "intern" in e:
        return 0
    nums = re.findall(r"\d+", e)
    return min(map(int, nums)) if nums else None


def is_fresher(job):
    """A post is for freshers if it accepts 0 or 1 years."""
    y = min_years(job["experience"])
    return y is not None and y <= 1


def dedupe(jobs):
    """Remove the same post listed twice (same company + title + city)."""
    seen, out = set(), []
    for j in jobs:
        k = (
            j["company"].strip().casefold(),
            j["title"].strip().casefold(),
            normalize_city(j["city"]).casefold(),
        )
        if k not in seen:
            seen.add(k)
            out.append(j)
    return out


def fresher_feed(jobs):
    return [dict(j, city=normalize_city(j["city"])) for j in dedupe(jobs) if is_fresher(j)]


def search(jobs, city=None, role_contains=None, fresher_only=True):
    """Filter jobs by city and title, returning newest posts first."""
    city_query = normalize_city(city).casefold() if city and city.strip() else None
    role_query = role_contains.strip().casefold() if role_contains and role_contains.strip() else None

    matches = []
    for job in jobs:
        normalized_city = normalize_city(job["city"])
        if fresher_only and not is_fresher(job):
            continue
        if city_query and normalized_city.casefold() != city_query:
            continue
        if role_query and role_query not in job["title"].casefold():
            continue
        matches.append(dict(job, city=normalized_city))

    matches.sort(key=lambda job: job.get("posted_on", ""), reverse=True)
    return dedupe(matches)


def serve(host="127.0.0.1", port=8000):
    """Serve GET /jobs with optional city and q query parameters."""
    jobs = load()

    class JobsHandler(BaseHTTPRequestHandler):
        def do_GET(self):
            request = urlsplit(self.path)
            if request.path != "/jobs":
                self.send_error(404)
                return

            params = parse_qs(request.query)
            results = search(
                jobs,
                city=params.get("city", [None])[0],
                role_contains=params.get("q", [None])[0],
            )
            response = json.dumps(results).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(response)))
            self.end_headers()
            self.wfile.write(response)

    with ThreadingHTTPServer((host, port), JobsHandler) as server:
        print("Serving job feed at http://{}:{}/jobs".format(host, port))
        server.serve_forever()


if __name__ == "__main__":
    serve()
