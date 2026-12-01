# API

The draft contract between the React app and the Express server. Build both sides against it. When a route changes, update this page in the same commit.

## General rules

- All `/api` routes need a signed-in session. Without one they return `401 { "error": "Not signed in" }`.
- Request and response bodies are JSON, except the CV upload.
- Errors return a status code and `{ "error": "Plain message" }`.
- Dates are ISO strings, for example `"2026-11-15T00:00:00.000Z"`.
- Every route only reads or changes the signed-in user's own data.

## Auth

### `GET /auth/google`

Redirects to Google's sign-in screen.

### `GET /auth/google/callback`

Google redirects here. The server saves the user, starts a session and redirects to `/sync`. If the user cancels, it redirects to `/connect?error=cancelled`.

### `POST /auth/logout`

Ends the session. Returns `{ "ok": true }`.

## User

### `GET /api/me`

```json
{
  "email": "student@example.com",
  "name": "Ali Khan",
  "lastSyncAt": "2026-11-08T09:12:00.000Z",
  "hasCv": true
}
```

## Sync

### `POST /api/sync`

Fetches new mail and stores opportunities. The first call covers 2 weeks.

```json
{ "added": 42, "total": 186, "lastSyncAt": "2026-11-08T09:14:00.000Z" }
```

If a sync is already running for this user, the call waits for that run and returns its result, so a double click or a React double request does not start two. If the Google token has expired it returns `401 { "error": "Google sign-in expired" }`, and the app sends the user to `/connect`.

### `GET /api/sync/status`

Read by the Sync page every 2 seconds while a sync runs.

```json
{ "stage": "sorting", "found": 312, "stored": 312, "sorted": 120, "done": false }
```

## Opportunities

### `GET /api/opportunities`

Returns every open opportunity. The React app loads the list once and filters, searches and sorts it in the browser, as the prototype does, so the tab counts, the For you ranking and the deadline chart come from one list. The query parameters below are optional and can be left unused.

Query parameters, all optional:

| Name | Values | Default |
|---|---|---|
| `type` | `internship`, `job`, `scholarship`, `event`, `other` | all |
| `q` | search text, matched against subject, organisation and sender | none |
| `sort` | `deadline`, `received` | `deadline` |
| `status` | `none`, `saved`, `applied`, `interview`, `rejected` | all |

```json
{
  "items": [
    {
      "id": "665f1c2e9b1e8a0012ab34cd",
      "subject": "Data Analyst Intern, Winter 2026",
      "organisation": "Kohsar Analytics",
      "category": "internship",
      "deadline": "2026-11-12T00:00:00.000Z",
      "receivedAt": "2026-10-30T07:40:00.000Z",
      "status": "saved",
      "skills": ["SQL", "Python", "Excel"],
      "needsReview": false
    }
  ]
}
```

`needsReview` is true when the model was unsure; those items form the "Maybe" list (CP-38). `categorySource` is `sender`, `keyword`, `model` or `user`, and `confidence` is the model's probability (null when a rule decided).

The client works out closing soon (a deadline within 7 days) and the skills matched with the CV from this list and `GET /api/cv`.

### `GET /api/opportunities/:id`

```json
{
  "id": "665f1c2e9b1e8a0012ab34cd",
  "subject": "Data Analyst Intern, Winter 2026",
  "from": "careers@kohsar.example",
  "organisation": "Kohsar Analytics",
  "category": "internship",
  "categorySource": "keyword",
  "confidence": null,
  "needsReview": false,
  "deadline": "2026-11-12T00:00:00.000Z",
  "applyLink": "https://kohsar.example/apply",
  "howToApply": "Apply through the form on our careers page by 12 November.",
  "gmailLink": "https://mail.google.com/mail/?authuser=student%40example.com#all/18c2f0a1b2c3d4e5",
  "snippet": "We are looking for a data analyst intern to join our team for eight weeks...",
  "skills": ["SQL", "Python", "Excel"],
  "status": "saved"
}
```

`gmailLink` is not returned yet; it is added in CP-30. The detail response also includes `receivedAt`.

### `GET /api/opportunities/:id/email`

The whole email, read from Gmail when the detail page opens and never stored. Links keep their address as "words (address)". For a forwarded email, `note` is the forwarder's note and signature and `message` is the forwarded message.

```json
{ "message": "Dear Students,\n\nAPIMatic is looking for ...", "note": "Dear All,\n\nPlease benefit.", "originalFrom": "Shazma Rubab <shazma.rubab@apimatic.io>" }
```

`401` if the Google sign-in has expired, `502` if Gmail could not be read (the page then shows the stored snippet).

### `PATCH /api/opportunities/:id`

Added early (CP-25) so the Detail page and Tracker work on real data; sender rules since CP-38.

Body with either field, or both:

```json
{ "status": "applied", "category": "job" }
```

Changing `category` saves a sender rule for that sender's full address, so later mail from it gets the same type, but only if the sender's other stored emails do not show a different opportunity type (a forwarder who sends every kind of mail gets no rule). Sending the same `category` back confirms a Maybe item: it clears `needsReview` and saves no rule. Returns the updated opportunity with `ruleSaved: true` or `false`.

## Where you stand

### `GET /api/stand?month=2026-10`

`month` is optional; without it the response covers all 6 months.

```json
{
  "months": ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"],
  "skills": [
    { "name": "Python", "count": 31, "onCv": true },
    { "name": "SQL", "count": 24, "onCv": true },
    { "name": "Figma", "count": 12, "onCv": false }
  ],
  "emails": 24,
  "coverage": 0.62,
  "gaps": [
    { "name": "Figma", "count": 12, "resource": { "name": "Figma Learn", "url": "https://help.figma.com/hc/en-us/categories/360002051613" } }
  ]
}
```

`emails` is how many opportunity emails the counts are based on. `coverage` is the share of the top requested skills that appear on the CV. A gap's `resource` is `null` when we have no resource for that skill, and the page then suggests learning it through projects and societies. Without a CV, `onCv` is false everywhere and `coverage` is `null`.

## CV

### `GET /api/cv`

```json
{ "fileName": "cv.pdf", "uploadedAt": "2026-11-02T10:00:00.000Z", "skills": ["Python", "SQL", "React"] }
```

Returns `404` if no CV has been uploaded.

### `POST /api/cv`

`multipart/form-data` with one field, `file`, a PDF up to 2 MB. The server reads the text, finds skills, stores them, and returns the same shape as `GET /api/cv`.

### `PUT /api/cv/skills`

```json
{ "skills": ["Python", "SQL", "React", "Git"] }
```

Returns the updated CV.

## Account

### `DELETE /api/account`

Deletes the user and everything linked to them, revokes the Google token, and ends the session. Returns `{ "ok": true }`.
