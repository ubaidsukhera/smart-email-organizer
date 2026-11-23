# Features

Must features make the app work at all. Should features are planned and expected, but they come after every Must feature works end to end.

## Feature list

| ID | Feature | Priority | Done when |
|---|---|---|---|
| FR-1 | Sign in with Google and grant read-only Gmail access | Must | A test user can sign in, the only Gmail scope requested is `gmail.readonly`, and they land on the sync page |
| FR-2 | Fetch the last 2 weeks of likely opportunity mail with a Gmail search, then new mail on each sign-in and on Refresh | Must | The first sync finishes, a second sync adds only new emails, and no email is stored twice |
| FR-3 | Sort each email as internship, job, scholarship, event or other | Must | Every stored opportunity has a type, and the sorting target below is met |
| FR-4 | Pull out deadline, organisation and apply link, and link to the original email | Must | The detail page shows these fields when the email has them and opens the email in Gmail |
| FR-5 | Search, filter by type, sort by deadline, and show what is closing soon | Must | All four work together on the dashboard |
| FR-6 | Count the skills and themes asked for most, month by month | Must | Where you stand shows counts per month that match a hand count on 20 emails |
| FR-7 | Disconnect Gmail and delete all stored data | Must | After deleting, the user, their opportunities, CV, rules and session are gone from the database and the Google grant is revoked |
| FR-8 | Correct a wrong type; the correction applies to later mail from that sender | Should | Changing the type saves a sender rule, and the next sync uses it |
| FR-9 | Upload a CV (PDF) and edit the skills read from it | Should | Skills appear after upload and edits are saved |
| FR-10 | Rank opportunities by skill match and show the matched skills | Should | A "best match" sort exists and each row can show its matched skills |
| FR-11 | Show how much of the most requested skills the CV covers, plus gaps with one starting resource each | Should | Where you stand shows a coverage figure and a gap list with a named free resource per gap |
| FR-12 | Mark an opportunity saved, applied, interview or rejected | Should | Status changes save, show a toast, and appear on the tracker |

## Pages

These come from the prototype in `frontend-prototype/` and keep the same names in React.

| Page | Route | Purpose | Features |
|---|---|---|---|
| Landing | `/` | Explains the app, links to the access page | |
| Connect | `/connect` | Explains what access is asked for, then starts Google sign-in | FR-1 |
| Sync | `/sync` | Shows progress of the first fetch | FR-2 |
| Dashboard | `/dashboard` | The list of opportunities | FR-3, FR-5, FR-10 |
| Detail | `/opportunity/:id` | One opportunity with its fields and actions | FR-4, FR-8, FR-12 |
| Where you stand | `/stand` | Skill counts, CV coverage, gaps | FR-6, FR-11 |
| Tracker | `/tracker` | Opportunities grouped by status | FR-12 |
| Profile | `/profile` | CV upload and skill editing | FR-9 |
| Settings | `/settings` | Disconnect and delete everything | FR-7 |

## Out of scope

The app will not send email, apply on the user's behalf, share mail data between users, scrape LinkedIn or Glassdoor, rewrite CVs with AI, or detect locations. It also will not be released publicly beyond Google's 100 test-user limit.

## Targets we measure

| What | Target | How we check |
|---|---|---|
| Sorting | Macro-F1 at least 0.75 and recall at least 0.70 for each opportunity type | A locked test set of at least 100 emails from our own inboxes, labelled by hand, compared with the app's type |
| Deadlines | Right in at least 60% of emails that state one | The same labelled emails |
| First sync | Under a minute for 2 weeks of mail | Timed on a real account |
| Skill counts | Match a hand count | 20 emails counted by hand |

Sorting uses sender and keyword rules first, then a small trained model for what the rules miss, and a "Maybe" list for uncertain emails (see [12-sorting-plan.md](12-sorting-plan.md)). Plain accuracy is not used because most mail is "other". The labelled emails are real mail, so they stay on our own computers and never go into the repo.

## Changes made after testing the prototype

- An access page comes before the Google screen, so students know what they are agreeing to.
- Opportunities are inbox-style rows, since cards were slower to scan.
- Closing soon is a single line at the top of the dashboard, so it does not need its own panel.
- The planned by-type chart was dropped, leaving one deadline chart.
