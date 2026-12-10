# Beep Job Feed

The project is organized into `Backend/` for the Python feed and `Frontend/` for the React app. See `ISSUE.md` for the original task requirements.

## Backend

```sh
cd Backend
pip install pytest
python -m pytest -q
python -m jobfeed.feed
```

The API is available at `http://127.0.0.1:8000/jobs?city=Pune&q=analyst`. Both query parameters are optional.

## Frontend

```sh
cd Frontend
npm install
npm run dev
npm run build
```

The mobile-first React + JavaScript page reads its static feed from `Frontend/public/jobs.json`. This file mirrors `Backend/data/jobs.json` so the Vercel deployment can run independently.
Reusable UI components are in `Frontend/src/components/`; job filtering and date helpers are in `Frontend/src/lib/jobs.js`.

To deploy on Vercel, import this repository and set **Root Directory** to `Frontend`. Use `npm run build` as the build command and `dist` as the output directory.
