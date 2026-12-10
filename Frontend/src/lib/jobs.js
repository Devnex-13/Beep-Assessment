const CITY_ALIASES = {
  bangalore: "Bengaluru",
  gurgaon: "Gurugram",
  delhi: "New Delhi",
  "navi mumbai": "Mumbai",
};

export function normalizeCity(city) {
  const normalizedCity = city.trim().toLocaleLowerCase();
  return CITY_ALIASES[normalizedCity] ?? normalizedCity.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function isFresher(job) {
  const experience = job.experience.toLocaleLowerCase();
  if (experience.includes("fresher") || experience.includes("intern")) return true;

  const years = experience.match(/\d+/g)?.map(Number) ?? [];
  return years.length > 0 && Math.min(...years) <= 1;
}

export function getUniqueFresherJobs(sourceJobs) {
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

export function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}
