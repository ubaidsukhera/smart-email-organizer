# Code standards

Rules for everyone who writes code here, in every session. They stop the code drifting into different styles. Naming and git rules are in [07-conventions.md](07-conventions.md); this page covers how the code itself is written.

## Mindset

- Read the docs before writing code. Check [04-architecture.md](04-architecture.md) and [05-api.md](05-api.md) rather than assuming.
- Build only what the current task needs. Note ideas for later, do not build them now.
- Finish one task before starting the next.
- Every change must be checkable straight away: a page you can open, a route you can call, a script that prints a score. If it cannot be checked, it is not finished.
- Simple beats clever. If a line needs a long explanation, rewrite it.
- Expect failures. Gmail, Google and the database will sometimes fail, and one failure must not crash the app.

## JavaScript

- Plain JavaScript with ES modules on both sides. No TypeScript.
- Two-space indentation, single quotes, no semicolons.
- `const` by default, `let` only when the value changes. Never `var`.
- `async`/`await` for anything asynchronous. Never leave a promise unhandled.
- No empty `catch` blocks. Log the error or handle it.
- No `console.log` left over from debugging. `console.error` with a prefix is fine in `catch`.
- No commented-out code and no `TODO` comments in committed files.
- Comments say why, not what.

## React (client)

- Function components only. One component per file, exported by name, for example `export function OppRow()`.
- Order inside a file: imports, the component, then inside it state, values worked out from state, handlers, and the returned JSX.
- Pages load data in a `useEffect`, through functions in `api.js`. Small components such as `OppRow`, `Bars` and `Toast` receive props and never fetch.
- Use classes from `style.css`. No inline styles, and no new CSS until the closest existing class has been tried. Where the prototype used an inline style, add a small class at the end of `style.css` instead.
- Check every new screen at phone width as well as desktop.
- A saved change shows a toast. A failed one shows a plain sentence, never the raw error.

## Express (server)

- Routes only receive the request, call a function, and send the answer. The work itself (Gmail calls, sorting, extracting) lives in `server/lib/`.
- Every route handler has a `try`/`catch`. The `catch` logs with the route as a prefix and returns a generic message.
- Check the input before using it: a valid id, a type from the known list, a month in the form `2026-10`.
- Success returns the data shape shown in [05-api.md](05-api.md). Failure returns `{ "error": "Plain message" }` with the right status code (400, 401, 404 or 500).
- Never put `error.message`, a stack trace or a token in a response.
- Every `/api` route sits behind one `requireAuth` check that reads the session.

```js
// server/routes/opportunities.js
router.get('/:id', async (req, res) => {
  try {
    const opp = await Opportunity.findOne({ _id: req.params.id, userId: req.session.userId })
    if (!opp) return res.status(404).json({ error: 'Not found' })
    res.json(opp)
  } catch (err) {
    console.error('[opportunities/get]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})
```

## Database

- Every query that touches opportunities, CVs or sender rules includes `userId: req.session.userId`. A query without it is a bug, even if it seems to work.
- Fields and indexes follow the models in [04-architecture.md](04-architecture.md). Change the doc in the same commit as the model.
- Save only extracted fields and a snippet of about 200 characters. The full email text is never written to the database, a file or a log.

## Security

- The only Gmail scope is `gmail.readonly`.
- Refresh tokens are encrypted before saving and are never logged or sent to the browser.
- Secrets come from environment variables. `.env` is never committed; `.env.example` lists the names only.
- Real email content, including the labelled test set, stays in `local/`, which git ignores.

## Values used in more than one place

Define a value once and import it: the 7-day closing-soon window, the 6-month sync window, the five categories, the five statuses and the 2 MB CV limit. The server keeps them in `server/lib/constants.js` and the client in `client/src/constants.js`. Do not type the same number or list in two files.

## Imports

- Order: packages first, then our own files.
- Server imports include the `.js` extension, since Node requires it for ES modules.
- Do not import across more than two folder levels. If the path needs `../../../`, move the code.

## Dependencies

Install a package only when it saves real work. Before adding one, check whether Node, React or a package from the list already does the job.

Approved:

- Client: `react`, `react-dom`, `react-router-dom`, `vite`, `@vitejs/plugin-react`
- Server: `express`, `mongoose`, `express-session`, `connect-mongo`, `googleapis`, `chrono-node`, `pdf-parse`, `multer`

CV parsing uses the `PDFParse` class from `pdf-parse` 2.x. Pass the uploaded bytes, disable evaluation and destroy the parser when finished.

Anything else needs agreement from both of us, and this list is updated in the same commit. Use `node --env-file=.env` and `node --watch` instead of `dotenv` and `nodemon`.

## Checking a change

Before committing:

1. Run the app and use the feature once, start to finish.
2. Try one failure: signed out, empty list, wrong id.
3. Confirm no secret, token or real email text is in the diff (`git diff --staged`).
4. Update the matching doc, and when a checkpoint is finished, tick it in the [progress tracker](10-progress-tracker.md) with a handoff note.
