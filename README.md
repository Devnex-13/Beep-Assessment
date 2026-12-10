# job-feed-starter (practice repo for a hiring task)

A small Python job feed. `jobfeed/feed.py` cleans `data/jobs.json` (325 fictional posts) into a fresher-only feed.
Run the tests: `pip install pytest && pytest -q`. See `ISSUE.md` for the task requirements.

Run the backend with `python -m jobfeed.feed`, then query for matching fresher jobs:
`http://127.0.0.1:8000/jobs?city=Pune&q=analyst`. Both query parameters are optional.

## React frontend

The mobile-first React + JavaScript page reads `data/jobs.json` and includes fresher-only roles, newest-first ordering, a city filter, and role/company search.

```sh
npm install
npm run dev
npm run build
```

To deploy on Vercel, import this repository and keep the project root set to `.`. Vercel detects Vite; use `npm run build` and `dist` as the output directory.
