# Opportune

A web app for university students. A student signs in with Google and gives read-only Gmail access. Opportune finds the opportunity emails (internships, jobs, scholarships, events), sorts them by type, and lists them on one dashboard with the deadline, organisation and apply link. A second page, Where you stand, counts the skills those emails ask for month by month, compares them with the student's CV, and lists the main gaps with one free learning resource each.

One student's mail is never shown to anyone else. Only extracted fields and a short snippet are stored, never full emails.

Built with the MERN stack: MongoDB, Express, React (Vite) and Node.js. Free tiers only.

## Status

Opportune is live on Render. Sign in with a Google account approved for the trial and grant read-only Gmail access to sync your opportunities. [Open Opportune](https://opportune-b858.onrender.com)

See the [progress tracker](docs/10-progress-tracker.md) for release checks and trial progress.

## Run it locally

You need Node.js 22 and Git. Replace `<repository-url>` with the repository's Git URL, then run these PowerShell commands from the directory where you want the checkout.

```powershell
git clone '<repository-url>' smart-email-organizer
Set-Location smart-email-organizer
npm.cmd --prefix .\server ci
npm.cmd --prefix .\client ci
```

The app needs no database scripts or sample data. MongoDB creates its collections the first time the app saves something, and the app reads your own Gmail once you sign in.

Copy `server/.env.example` to `server/.env` and fill in the values as described in [the architecture guide](docs/04-architecture.md). Open two PowerShell terminals in the repository root. Run the server in the first terminal.

```powershell
npm.cmd --prefix .\server run dev
```

Run the client in the second.

```powershell
npm.cmd --prefix .\client run dev
```

Open http://localhost:5173. The client forwards `/api` and `/auth` to the server.

If Vite reports that port 5173 is in use, reuse the running Opportune client or stop the old Vite process in its terminal. Google sign-in uses the callback registered for port 5173.

If sign-in says the local server is unavailable, check the server terminal and open http://localhost:5173/api/health. Once it returns `{"ok":true}`, start sign-in again from **Connect**. If the server reports an Atlas DNS timeout, use the standard `mongodb://` connection string from Atlas **Connect → Drivers** in your local `server/.env`, keeping the same database name, then restart the server.

Build the production client from the repository root with `npm.cmd --prefix .\client run build`. The [Render notes](docs/04-architecture.md#render-notes) cover running that build and the API from one address.

## Project layout

| Folder | What it holds |
|---|---|
| `client/` | React app (Vite) |
| `server/` | Express API, Mongoose models, Gmail and sorting code |
| `docs/` | What we build and how: start with [docs/README.md](docs/README.md) |
| `local/` | Real email data for testing. Ignored by git, never committed |

## Working on it

Read [docs/11-workflow.md](docs/11-workflow.md) and [docs/09-code-standards.md](docs/09-code-standards.md) before your first change.
