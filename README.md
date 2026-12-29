# ElectroEnglish B1

A free self-study website for the guide "Professional English for Electrical Engineers: A Self-Study Guide (B1)". Students and practising engineers create an account, and their test results, can-do ratings, flashcards and study hours are saved in a database.

- **Front end:** React 19, React Router, Vite (`src/`)
- **Back end:** Node.js with Express (`server/`). On Vercel the same code runs as a Vercel Function (`api/index.js`).
- **Database:** SQLite through libSQL. On your computer it is one file, `data/electroenglish.db`. On Vercel it is a Turso database (hosted SQLite).

## Run it on Windows

1. Install Node.js, the LTS version, from https://nodejs.org.
2. Double-click `start.bat`. The first time it installs what the site needs (about a minute, needs internet). Then the browser opens http://localhost:5173.
3. To stop the site, close the black window. Accounts stay in `data/electroenglish.db`.

From a terminal in the project folder:

```
npm install
npm run dev
```

## Put it online with Vercel

Vercel builds the site from GitHub on every push to `main`. Vercel does not keep files between requests, so accounts need a hosted database. Connect Turso once:

1. In the Vercel dashboard, open the project and go to **Storage**.
2. Choose **Create Database**, pick **Turso Cloud** (free plan), and create a database.
3. Connect it to this project for Production and Preview. Vercel adds `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` to the project.
4. Redeploy (Deployments, the latest one, **Redeploy**). The tables are created on the first request.

Until a database is connected, the site works for guests and the sign-up form says that accounts are not available yet.

## Run it on your own server

```
npm install
npm run build
npm start
```

`npm start` serves the built site and the API on port 8080 (set `PORT` to change it). Run it behind HTTPS and set `EE_SECURE=1` so the login cookie is sent only over HTTPS. `EE_DB` sets another path for the database file, and `TURSO_DATABASE_URL` with `TURSO_AUTH_TOKEN` use a Turso database instead.

`GET /api/health` shows which database the site uses (a short fingerprint of its address), how many accounts it holds and the deployment id. If the fingerprint changes between deployments, each deployment has its own database and accounts will vanish. That happens when the Turso integration's "branch" deployment action is on for Production (Vercel: Storage, the Turso database, Settings). Keep it for Preview only; previews then get their own throwaway databases.

## Placement test for engineers

Practising engineers can take a placement test (`/placement`): 24 questions and three short writing tasks. The server scores it (`server/placement.js`, questions in `src/data/placement.js`) and the learner starts from the first module they don't know yet. Earlier modules count as done but stay open.

The writing is checked by Google's Gemini API when `GEMINI_API_KEY` is set (Vercel: Settings, Environment Variables). Only the task wording and the answers are sent, never a name or email, because Google may use free-tier input to improve its products. `GEMINI_MODEL` picks another model. Each account can take the test 3 times a week, and after `EE_AI_DAILY_LIMIT` (default 150) AI-checked tests in a day the rest are scored from the questions only. Without a key, or if Gemini fails, the test is scored from the questions only, with a stricter rule.

## How accounts work

- Passwords are stored as scrypt hashes. A login creates a session cookie (30 days); the database keeps only a hash of it.
- A visitor can use everything without an account. Their work is kept in the browser and moves into the account when they register.
- API: `POST /api/register`, `POST /api/login`, `POST /api/logout`, `GET /api/me`, `PATCH /api/me`, `DELETE /api/me` (needs the password), `PUT /api/progress`.
- Progress is saved to the database about half a second after each change, and again when the learner leaves the page. If a save fails, the site retries every 5 seconds and shows a warning.
- Each learner has a profile page (`/profile`): their progress, their name, role and affiliation, a profile picture, logging out and deleting the account. Deleting removes the account, its picture, its sessions and all progress.
- Profile pictures are cut to a 320 px square in the browser (`src/lib/picture.js`) and kept in the database. Without one, a circle shows the first letter of the name.
- To back up a local database, copy `data/electroenglish.db` while the server is stopped. Turso keeps its own backups.

## Content

- **Video lessons:** YouTube video ids per module are in `src/data/videos.js`. The site only embeds them, so a video disappears from the page if its owner removes it.
- **Listening:** audio files are in `public/audio`, and their timings, transcripts, credits and licences are in `src/data/listening.js`. The course dialogues are read by computer voices (Kokoro, Apache 2.0). The real recordings are US government works in the public domain; four are hosted here and four play directly from Wikimedia Commons.
- **Course content** from the guide is in `src/data/content.json` (modules, a glossary of 172 terms, grammar, writing, speaking, resources).
- **More glossary terms** are in `src/data/glossary-extra.js`, grouped by module. Add a line there to add a term. They appear in the Technical Glossary, and in the flashcards once a learner saves them. The module word lists and tests use only the guide's vocabulary.
- **The crew** (Timur, Aru, Dana, Bolat): what they say and which modules each one guides are in `src/data/crew.js`. They are drawn in `src/components/Engineer.jsx`, and the switch they close after a passed test is in `src/components/SwitchScene.jsx`.
- **Grammar practice** exists for Module 6 only, from the guide's Task B keys. Add more in `src/data/practice.js`.
- **Module tests** are built from each module's vocabulary, plus extra questions for Module 6 in `src/data/practice.js`.
- Replace `[AUTHOR NAME]`, `[UNIVERSITY]` and `[YEAR]` in `src/components/Layout.jsx`.
