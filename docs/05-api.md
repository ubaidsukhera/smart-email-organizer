# API

The draft contract between the React app and the Express server. Build both sides against it. When a route changes, update this page in the same commit.

## General rules

- All `/api` routes need a signed-in session. Without one they return `401 { "error": "Not signed in" }`.
- Request and response bodies are JSON, except the CV upload. After authentication, malformed JSON returns `400`.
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
| `tracked` | `1` returns tracked applications, including those whose deadlines passed | open opportunities |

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
  "requirements": ["Enrolled in an undergraduate programme", "Basic knowledge of SQL"],
  "gmailLink": "https://mail.google.com/mail/?authuser=student%40example.com#all/18c2f0a1b2c3d4e5",
  "snippet": "We are looking for a data analyst intern to join our team for eight weeks...",
  "skills": ["SQL", "Python", "Excel"],
  "status": "saved"
}
```

The detail response also includes `receivedAt`. `requirements` contains up to four lines from explicit eligibility or requirement sections. It is empty when none were extracted.

### `GET /api/opportunities/:id/email`

The whole email, read from Gmail when the detail page opens and never stored. Links keep their address as "words (address)". For a forwarded email, `note` is the forwarder's note and signature and `message` is the forwarded message.

```json
{ "message": "Dear students,\n\nApplications are open ...", "note": "For anyone interested.", "originalFrom": "Careers Team <careers@example.com>", "requirements": [] }
```

The email response can extract requirements for older opportunities without saving another copy. Returns `401` if the Google sign-in has expired or `502` if Gmail could not be read. The page shows the stored snippet if the full email could not be read.

### `PATCH /api/opportunities/:id`

Added early (CP-25) so the Detail page and Tracker work on real data; sender rules since CP-38.

Body with either field, or both:

```json
{ "status": "applied", "category": "job" }
```

Changing `category` saves a sender rule for that sender's full address, so later mail from it gets the same type, but only if the sender's other stored emails do not show a different opportunity type (a forwarder who sends every kind of mail gets no rule). Sending the same `category` back confirms a Maybe item: it clears `needsReview` and saves no rule. Returns the updated opportunity with `ruleSaved: true` or `false`.

## Where you stand

### `GET /api/stand?month=2026-10`

`month` is optional and uses `YYYY-MM`. An invalid month returns `400`. Without it, the response covers the current calendar month and the previous five, which are always listed in `months` from oldest to newest. Month boundaries use the email's UTC receipt date.

```json
{
  "months": ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"],
  "skills": [
    { "name": "Python", "count": 31, "onCv": true },
    { "name": "SQL", "count": 24, "onCv": true },
    { "name": "React", "count": 12, "onCv": false },
    { "name": "Git", "count": 5, "onCv": true }
  ],
  "emails": 42,
  "coverage": 0.75,
  "gaps": [
    { "name": "React", "count": 12, "resource": { "name": "Learn React", "url": "https://react.dev/learn" } }
  ]
}
```

`emails` is how many opportunity emails in the period have at least one stored skill. Each email counts once per skill. `skills` lists up to ten skills by count, with alphabetical order for ties. The counts include opportunities whose deadlines have passed.

`coverage` is the share of the listed skills found on the signed-in user's CV, matched by name regardless of case. `gaps` lists up to four of the most requested missing skills. Each skill in the shared list has one named free resource. An older skill without an entry can return `resource: null`, and the page then suggests learning it through projects and societies.

Without a CV, `onCv` is false for every skill and the response has `coverage: null` and `gaps: []`. A period without requested skills also has `coverage: null` and `gaps: []`. An uploaded CV with no saved skills has `coverage: 0` when there are requested skills.

## CV

### `GET /api/cv`

```json
{ "fileName": "cv.pdf", "uploadedAt": "2026-11-02T10:00:00.000Z", "skills": ["Python", "SQL", "React"] }
```

Returns `404` if no CV has been uploaded.

### `POST /api/cv`

`multipart/form-data` with one field, `file`, a PDF up to 2 MB. The server reads selectable text, finds skills using the shared list, and replaces the signed-in user's CV. It discards the PDF and returns the same shape as `GET /api/cv`. A valid PDF with no matching skills returns `skills: []`.

Invalid, unreadable or oversized uploads return `400`. Cross-origin browser uploads return `403`.

### `PUT /api/cv/skills`

```json
{ "skills": ["Python", "SQL", "React", "Git"] }
```

Replaces the signed-in user's saved skill list and returns the updated CV in the same shape as `GET /api/cv`. Names are trimmed, duplicates are ignored regardless of case, and recognised names use the spelling from the shared skill list. An empty array clears the list.

An invalid list or a blank name returns `400`. Cross-origin browser edits return `403`. If the user has no uploaded CV, returns `404`.

## Account

### `DELETE /api/account`

Deletes the signed-in user, their opportunities, CV, sender rules and all sessions. Revokes their Google refresh token and returns `{ "ok": true }` when complete. Cross-origin requests return `403`. Concurrent account changes return `409` so the user can retry after they finish.

If Opportune data is deleted and Google revocation fails, returns `502` with `{ "error": "Your Opportune data was deleted, but Google access could not be revoked." }`. The client directs the user to Google account connections.
