# Overview

## The problem

University students get internship, job, scholarship and event emails mixed in with everything else in their inbox. Deadlines pass because the email was buried, and the details that matter (who is offering it, when it closes, where to apply) are spread across long messages. Students also have no easy way to see which skills these opportunities keep asking for, or how their own CV compares.

## The idea

Opportune is a web app that reads a student's Gmail (read-only), finds the opportunity emails, and puts them in one list with the deadline, organisation and apply link pulled out. A second page, Where you stand, counts the skills those emails ask for month by month, compares them with the skills on the student's CV, and names the most common gaps with one free learning resource for each.

One student's mail is never shown to anyone else, never made public, and never sent anywhere outside the app.

## Who it is for

University students who use Gmail and receive opportunity mail from their university, societies, mailing lists and companies.

## How it works, start to finish

1. The student opens the landing page and goes to the access page, which explains in plain words what the app will read and what it will never do.
2. They sign in with Google and grant read-only Gmail access.
3. The server searches the last 2 weeks of mail for likely opportunity emails. The sync page shows progress.
4. Each email is sorted into internship, job, scholarship, event or other, using sender and keyword rules and a small trained model, with uncertain emails put in a "Maybe" list.
5. The server pulls out the deadline, organisation, apply link and skills mentioned, and stores those fields with a short snippet. It never stores the full email.
6. The dashboard lists the opportunities as rows, like an inbox, with tabs by type, search, sorting by deadline and a closing-soon line at the top.
7. The detail page shows one opportunity, a link to the original email in Gmail, and controls to change its status or correct its type.
8. Where you stand shows skill counts by month, how much of the most requested skills the CV covers, and the gaps.
9. The tracker groups opportunities by status: saved, applied, interview, rejected.
10. Settings lets the student disconnect Gmail and delete everything the app stored.

After the first sync, new mail is fetched on each sign-in and when the student presses Refresh.

## What guides every choice

- Privacy first. Read-only Gmail scope, tokens encrypted on the server, only extracted fields stored, and a delete button that removes everything.
- Zero cost. Free tiers only, no paid APIs, and the app never calls a paid AI service.
- Simple code. Short files, plain logic, and nothing the person who wrote it cannot explain line by line.
- A calm interface. It should look like a well-made everyday tool (think Linear, GitHub or Stripe) and leave out decoration.

## Words we use

| Word | Meaning |
|---|---|
| Opportunity | One email the app thinks is an internship, job, scholarship, event or other offer |
| Type or category | Internship, job, scholarship, event or other |
| Sync | Fetching mail from Gmail and turning it into opportunities |
| Closing soon | A deadline within the next 7 days |
| Sender rule | A saved correction: "mail from this domain is always this type" |
| Status | Where the student is with an opportunity: none, saved, applied, interview, rejected |
| Where you stand | The page comparing requested skills with CV skills |
| Gap | A frequently requested skill that is missing from the CV |
