# Architecture

This is the current plan. Adjust it when the code shows a better way, and update this page in the same commit.

## Stack

| Part | Tool |
|---|---|
| Frontend | React with Vite, React Router |
| Backend | Node.js with Express |
| Database | MongoDB Atlas (free tier) with Mongoose |
| Google | `googleapis` package for sign-in and the Gmail API |
| Sessions | `express-session` with `connect-mongo` |
| Text work | `chrono-node` for dates, `pdf-parse` for CV text, `multer` for uploads, our own skill list |
| Hosting | One Render free web service |

## Folder layout

```
smart-email-organizer/
  client/                 React app (Vite)
    src/
      main.jsx            entry, router
      App.jsx             routes
      api.js              all fetch calls in one place
      pages/              Landing, Connect, Sync, Dashboard, Detail, Stand, Tracker, Profile, Settings
      components/         Shell, OppRow, Due, Bars, Toast
      styles/style.css    copied from the prototype, unchanged
      fonts/              beside styles/, so the font paths in style.css still work
      constants.js        categories, statuses and other shared values
      dates.js            today, relative times (the fixed mock date lives here)
      toast.js            toast('message') from any file
      mock-data.js        used until the API is ready
  server/                 Express API
    index.js              app setup, sessions, routes, serves client/dist in production
    routes/               auth.js (sign-in, logout), sync.js, opportunities.js, account.js (GET /me), stand.js, cv.js (read, upload and edit skills)
    models/               User.js, Opportunity.js, Cv.js, SenderRule.js
    lib/
      google.js           OAuth client and Gmail calls (list ids, fetch one message in format full)
      sync.js             search query, batches of 10, stores snippets, progress, one run per user at a time
      crypto.js           encrypt and decrypt refresh tokens
      requireAuth.js      401 when there is no signed-in session
      sort.js             sender rules, trusted keyword rules, then the model; sets category, source, confidence and needsReview; keyword rules only if model/ is missing
      embed.js            text to word pieces to one vector of 256 numbers, using model/tokens.json and model/vectors.bin
      classify.js         vector to a type and confidence using model/classifier.json (logistic regression)
      extract.js          deadline (chrono-node, day-first dates), organisation, apply link, skills; opportunities only
      skills.js           shared skill patterns and one named free resource per skill
      stand.js            monthly opportunity skill counts, CV coverage and gaps for the signed-in user
      cv.js               extracts text from a PDF in memory and saves one CV per user
      constants.js        categories, statuses, closing-soon and sync windows
    model/                vectors.bin (int8 vectors, about 8 MB), tokens.json (word pieces), classifier.json (weights, Maybe level, trusted rules); made by training/export_model.ipynb, no email in them
    scripts/              check-crypto.js and check-models.js, run by hand to check a part; score.js (`npm run score`) checks the sorter on the labelled mail in local/; reset.js clears one user's opportunities (development only); label/ holds the one-off labelling tool (pull.js, label.js, label.html), run by hand and never in production
    .env.example          names of the variables, no values
  training/               Colab notebooks: sorting_comparison.ipynb (CP-26a) and export_model.ipynb (writes server/model/); no email data in them
  docs/                   these files
  frontend-prototype/     the finished HTML prototype, kept as a reference until the port is done
```

## How the parts talk

In development, Vite runs the React app on port 5173 and forwards `/api` and `/auth` requests to Express at `127.0.0.1:3000`. Vite fails to start if 5173 is occupied because Google Cloud registers the callback at that port. The `/api` proxy preserves the browser-facing `Host` header so Express can verify the `Origin` of CV uploads and skill edits. If Express is unreachable during Google sign-in, Vite redirects to Connect with a plain message and discards the callback query.

In production, `npm run build` creates `client/dist`, and Express serves those files. Pages and API share one web address on Render.

## Sign-in flow

1. The Connect page links to `GET /auth/google`.
2. The server redirects to Google asking for `openid email profile` and `gmail.readonly`, with `access_type=offline` so Google returns a refresh token.
3. Google sends the user back to `GET /auth/google/callback` with a code.
4. The server swaps the code for tokens, encrypts the refresh token, saves or updates the User, starts a session, and redirects to `/sync`.

The browser only ever holds a session cookie. Tokens stay on the server.

## Sync flow

1. `POST /api/sync` (the Sync page reads progress from `GET /api/sync/status`) loads the user's refresh token and asks Gmail for message IDs matching the search query. The first sync covers 2 weeks (`SYNC_DAYS`); later syncs start from `lastSyncAt`.
2. For each new message ID, the server fetches the message, reads the sender, subject, date, text body and links (one fetch per email; the two-pass plan was dropped, see `08-decisions.md`). A message that fails to fetch is skipped and logged.
3. `sort.js` picks a type from the subject and snippet. A saved sender rule (by address) wins; then trusted keyword rules; then the model. Below the confidence threshold the email gets `needsReview: true`.
4. `extract.js` pulls the organisation for every email, and the deadline, apply link and skills for opportunities, from the full text.
5. The server saves an Opportunity with these fields and a snippet of about 200 characters, then throws the full text away.
6. `lastSyncAt` is updated.

A starting search query, to tune against the labelled set:

```
newer_than:14d (internship OR intern OR job OR hiring OR scholarship OR fellowship OR event OR workshop OR "apply by" OR deadline)
```

Fetch messages in small batches so the first sync stays under a minute without hitting Gmail rate limits.

## Data models

```js
User {
  googleId: String, unique
  email: String
  name: String
  encryptedRefreshToken: String
  lastSyncAt: Date
  syncStage: String        // current step of a running sync, for the Sync page
  syncCounts: Object       // found, stored, sorted so far
  createdAt: Date
}

Opportunity {
  userId: ObjectId -> User, indexed
  gmailId: String          // unique together with userId, stops duplicates
  from: String
  fromDomain: String
  fromAddress: String      // the sender's full address, used by sender rules
  howToApply: String | null  // the email's own line about applying, at most 300 characters
  requirements: [String]    // up to four lines under an explicit requirements heading, at most 300 characters total
  subject: String
  snippet: String          // short, never the full email
  receivedAt: Date
  category: 'internship' | 'job' | 'scholarship' | 'event' | 'other'
  categorySource: 'sender' | 'keyword' | 'model' | 'user'
  confidence: Number | null                    // the model's probability for its answer; null when a rule decided
  needsReview: Boolean                         // true when the model's confidence is below the Maybe level
  deadline: Date | null
  organisation: String | null
  applyLink: String | null
  skills: [String]
  status: 'none' | 'saved' | 'applied' | 'interview' | 'rejected'
}

Cv {
  userId: ObjectId -> User, unique
  fileName: String
  text: String             // extracted text, excluded from reads by default and never returned by the API
  skills: [String]
  uploadedAt: Date
}

SenderRule {
  userId: ObjectId -> User
  fromAddress: String      // unique together with userId; a domain such as a university can send every kind of mail
  category: String
}
```

Every query filters by the signed-in user's `userId`. No route returns data for another user.

An opportunity is open until its deadline passes; items with no deadline stay open. There is no stored `archived` flag, since it can be worked out from `deadline`.

## Security rules

- Gmail scope is `gmail.readonly` and nothing more.
- Refresh tokens are encrypted with Node's `crypto` (AES-256-GCM) using `TOKEN_KEY` before they reach the database.
- Session cookies are `httpOnly`, `sameSite: 'lax'`, and `secure` in production.
- CV uploads and skill edits reject cross-origin browser requests. The PDF is processed in memory and discarded. The CV API returns only the filename, upload date and skills.
- Secrets live in environment variables, never in code or in git.
- Store extracted fields and a short snippet only, never full email bodies or attachments.
- Delete account removes the User, Opportunities, Cv, SenderRules and all sessions for that user. The service blocks concurrent writes for that user while deleting, then attempts to revoke the Google token. A revoke failure is reported separately from local data deletion.
- Real email data, including the labelled test set, stays out of the repo.
- The sign-in flow checks the OAuth `state` value, so a forged callback is rejected.
- Auth and API responses are not cached. Request errors log a route label and safe error metadata. The development proxy omits callback URLs from upstream error logs.
- Links found in emails are untrusted. Only `http` and `https` links are kept, and email text is never inserted into the page as HTML.

## Environment variables

| Name | What it is |
|---|---|
| `PORT` | Port the server listens on, 3000 locally (the Vite proxy points at it) |
| `MONGODB_URI` | Atlas connection string with the database name in the path, for example `/opportune`. If SRV or TXT lookups fail locally, use the Atlas-provided standard `mongodb://` connection string. |
| `GOOGLE_CLIENT_ID` | From Google Cloud, OAuth client |
| `GOOGLE_CLIENT_SECRET` | From Google Cloud, OAuth client |
| `GOOGLE_REDIRECT_URI` | `http://localhost:5173/auth/google/callback` locally (the Vite proxy forwards it to the server), the Render URL in production |
| `SESSION_SECRET` | A long random string. Each person can use their own |
| `SYNC_DAYS` | Optional. How many days the first sync reads, default 14. Raise it only to collect more mail for labelling |
| `DNS_SERVERS` | Optional, for local use. Comma-separated DNS servers (for example `8.8.8.8,1.1.1.1`) for networks whose DNS refuses the Atlas lookup (`querySrv ECONNREFUSED`) |
| `TOKEN_KEY` | 32 random bytes as hex (64 characters), for token encryption. Both of us use the same one, because the tokens are saved in the shared database |
| `NODE_ENV` | `production` on Render |

Make `SESSION_SECRET` and `TOKEN_KEY` with this command, one run for each:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Google Cloud setup

The OAuth app stays in Testing mode. That allows up to 100 test users, each added by email. Users see an "unverified app" screen and need to sign in again about once a week, because Google expires refresh tokens for apps in Testing after 7 days. The app should handle an expired token by sending the user back to sign in, without showing an error page.

## Render notes

`render.yaml` defines a single free Node web service. It installs both packages from their lockfiles, builds the client, and starts Express. The health check calls `/api/health`.

In the Render Dashboard, create a Blueprint from the repository and select the approved GitHub branch with `render.yaml`. Enter the Atlas URI and OAuth credentials in Render, using the existing `TOKEN_KEY` if the database already contains encrypted refresh tokens. Render generates the session secret.

Confirm the HTTPS address shown on the new service. Set `GOOGLE_REDIRECT_URI` to that address followed by `/auth/google/callback`, and register that exact URI in the Google Cloud OAuth client. Verify `/api/health` returns 200, then sign in with a Google OAuth test user and confirm that sync reaches the dashboard. Record the sync time and peak memory from the Render logs.

The free web service sleeps after 15 minutes without traffic and takes about a minute to wake. Keep the first page light so the wait is the only delay.

Behind Render's proxy, Express uses `app.set('trust proxy', 1)` for secure session cookies. In the Render service, find its shared outbound IP ranges under **Connect → Outbound**. Add those ranges to the Atlas IP access list alongside any entries the team needs for local access. [Render outbound IP addresses](https://render.com/docs/outbound-ip-addresses)
