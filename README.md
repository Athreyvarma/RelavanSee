# RelavanSee

[Open RelavanSee](https://relavansee.onrender.com)

Explore an idea before building it. Enter a short description, inspect public GitHub projects with overlapping vocabulary and revise your idea. Reports can be saved for seven days in MongoDB and reopened in the same browser.

![Desktop search](docs/home-1366.png)

[Mobile layout](docs/home-390.png) · [Example search results](docs/results.png)

## Run locally

Use Node.js 24 and npm. In the extracted project directory, run the following commands in PowerShell.

    npm ci
    Copy-Item .env.example .env
    npm test
    npm run build
    npm start

Open http://localhost:5500 and check http://localhost:5500/api/health. For development use npm run dev instead of npm start and follow the Vite link. Restart after editing .env.

To enable history, set MONGODB_URI in .env to a local database such as mongodb://127.0.0.1:27017/relavansee or an Atlas connection string with a database name. Use a database account limited to this app and permit the application's network access in Atlas. Keep .env out of Git. Without MongoDB, search works and history returns 503.

## Architecture

React and CSS render the form and reports. Vite builds client/dist. Express serves that build and handles the API on the same origin. The search module fetches public repository metadata. Mongoose stores only reports the user asks to save.

- GET /api/health reports HTTP and database status separately.
- POST /api/check-idea accepts JSON such as `{"idea":"food donation app for students","save":true}`. It returns ranked matches, keywords and the actual save outcome. Invalid requests return 400. A search outage returns 503.
- GET /api/history selects up to 20 reports by a random HttpOnly browser cookie. Anyone using that browser profile can read those reports. MongoDB TTL deletion is asynchronous.

## Scoring and limitations

Search uses the first two distinct non-stopword English terms of at least three characters. Put important terms first. The backend compares the idea against up to eight GitHub names and descriptions using TF-IDF weighted vectors and cosine similarity. The percentage measures text overlap in this result set. It cannot establish novelty. Different wording, missing descriptions and changing search results affect scores. GitHub can rate-limit public searches. Empty results and upstream failures are separate states. Revision guidance is rule-based. No generative AI key is needed. Avoid sensitive descriptions. This demo lacks account recovery and per-user rate limits.

## Verification

Run npm test for six Node and Supertest tests with controlled search responses and a test store. For a live check, use Food donation, select Save, analyse and open History. Refresh, reopen the report, click Revise and change the audience. Verify that a separate private browser session cannot see the saved report. Check disconnected database behaviour and test on a phone after deploying.

## Deployment

Use one Render Node web service from the public GitHub repository root. Choose Free. Build with `npm ci --include=dev && npm run build` and start with `npm start`. Set NODE_ENV to production and MONGODB_URI in Render only. Use /api/health for liveness. Confirm that database is connected separately and repeat the save and reload check on the public URL.

## AI development record

ChatGPT assisted with this initial implementation and testing. Code0 activities are pending. Use [the development worksheet](docs/Code0.md) to record actual work and add the verified activities here before submitting.
