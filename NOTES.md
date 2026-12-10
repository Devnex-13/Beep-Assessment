Fixed city aliases to normalize case, experience ranges to use their lowest year count, and duplicate matching to ignore case.
Added `search(jobs, city=None, role_contains=None, fresher_only=True)` with normalized city/title filters and newest-first results.
Added a standard-library HTTP server at `GET /jobs?city=Pune&q=analyst`; no framework or dependency was needed.
The three baseline tests failed for the issues above; no tests were edited.
Kept the existing first-match duplicate policy and did not add URL-based identity.
Added a mobile-first React + JavaScript frontend with city filtering and role/company search.
No live deployment yet; the Vercel-ready app builds to `dist`.
Pushed to https://github.com/Devnex-13/Beep-Assessment.
