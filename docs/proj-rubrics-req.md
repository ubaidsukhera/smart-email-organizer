# Project requirements and rubrics

The full project brief and rubrics, followed by where Opportune stands against them (status on 2026-12-03). Part 1 restates the brief; Part 2 is our own gap analysis and plan.

---

# Part 1: Project brief

## Web Engineering Project: Project Details and Rubrics

**Course:** CS344 Web Engineering
**Group project:** Proposal, Design, Implementation and Final Presentation

## 1. Project Overview

The semester project asks each group to take a website from idea to working product. It is completed in four connected stages, each building on the one before:

1. **Website Proposal:** the project concept, target users, goals, and a Software Requirements Specification (SRS).
2. **Website Design:** the visual identity, sitemap, wireframes, and a clickable prototype.
3. **Website Implementation:** a working website with a front end, server-side features backed by a database, a shared Git repository, and a report.
4. **Final Presentation:** a live demonstration of the finished project, covering deployment, architecture and protocols, security, performance, and testing.

This document explains what is expected across the whole project and gives the detailed rubrics used to grade the implementation stage and the Final Presentation. The rubrics for the proposal and design stages are given in their own briefs.

## 2. Learning Outcomes

| CLO | Outcome | Assessed through |
|---|---|---|
| CLO 1 | Apply core technologies to real-world problems | Website Implementation (front end, server-side features), Final Presentation |
| CLO 2 | Understand the fundamental concepts, protocols, and architectures that support web-based solutions | Final Presentation (architecture, HTTP, security, deployment) |
| CLO 5 | Perform effectively both individually and as a member of a team | Version control, contribution table, individual Q&A |

## 3. Groups

- Each group keeps the same members and the same project topic from the proposal to the Final Presentation.
- Every member must contribute to both the front end and the server side in some way, even if one member leads each area.
- Changes to group membership or topic need the instructor's written approval.

## 4. Project Stages and Timeline

| Stage | Main deliverable | Marks | Due date |
|---|---|---|---|
| Website Proposal | Website proposal and SRS | As per proposal brief | [Date] |
| Website Design | Visual identity, wireframes, clickable prototype | As per design brief | [Date] |
| Website Implementation | Working website, source code, repository, report | 30 | [Date] |
| Final Presentation | Live demo and viewing of deployed project | 30 | [Date] |

## 5. Project Scope and Minimum Requirements

Groups choose their own website topic (approved at the proposal stage). Whatever the topic, the final project must meet these minimum requirements.

### Front end

- At least four pages from your sitemap, including a Home page.
- Faithful to the approved design, with any deviations explained.
- Responsive on mobile, tablet, and desktop.
- Semantic HTML5, external CSS, JavaScript, and consistent navigation.
- Basic accessibility: alt text, form labels, sufficient colour contrast, keyboard navigation.

### Server side

- At least two dynamic features using a server-side component and a database, for example:
  - user registration and login
  - a form whose submissions are stored in the database
  - create, read, update, and delete (CRUD) operations on content
  - search, filtering, or sorting driven by database queries
  - an admin page for managing content or users
- Server-side validation of user input and sensible error messages.

### Engineering practice

- A shared Git repository used from the start of the implementation stage, with commits from every member.
- A README with setup and run instructions.
- No passwords, API keys, or other secrets committed to the repository.

## 6. Technical Guidelines

- **Technology stack:** free choice. Typical combinations are HTML, CSS, and JavaScript (or React or Vue) on the front end with Node.js/Express, Flask, Django, PHP, or ASP.NET on the back end, and MySQL, PostgreSQL, SQLite, or MongoDB for data. You must be able to explain every technology you use.
- **Version control:** GitHub or GitLab. Use branches or pull requests where possible and write meaningful commit messages.
- **Hosting:** GitHub Pages, Netlify, Vercel, Render, Railway, or a similar service. If a full public deployment is not possible, you must still show the project running, with clear setup instructions.
- **Libraries and frameworks:** allowed if cited in the report and README.
- **AI tools:** may be used for learning and debugging, but you must understand and be able to explain all submitted code. Anything you cannot explain in the Q&A may be treated as not your own work.

## 7. Implementation Submission Summary

The full task descriptions are in the implementation brief. In summary, each group submits:

- A PDF report (4–6 pages) with the project recap, technology stack, front-end screenshots, dynamic features with database schema, version control details, a contribution table, and lessons learned.
- Complete source code (front end and back end).
- A README with setup and run instructions.
- Database scripts or sample data needed to run the project.
- The link to the shared Git repository.

## 8. Final Presentation Requirements

Each group presents the finished project to the instructor. The following is covered in the presentation and is not part of the implementation report.

### Format

- 10–12 minutes of demonstration, followed by 3–5 minutes of questions.
- Every member must speak and may be asked about any part of the project.
- The project must run live (deployed, or locally with a working setup).

### Content to cover

1. **Deployment:** where and how the site is hosted, and how someone else can run it.
2. **Architecture and protocols:** an architecture diagram (client, server, database, external services), the HTTP methods and status codes your site uses with at least three real request and response examples, and how a user action travels from the browser to the database and back.
3. **Security:** at least three measures applied (for example server-side validation, password hashing, protection against SQL injection or XSS, HTTPS, secure handling of secrets) and the threat each addresses.
4. **Performance and accessibility:** a Lighthouse (or similar) audit with scores, and at least two improvements made as a result.
5. **Testing:** a test table covering each implemented SRS requirement (requirement, test steps, expected result, actual result, pass or fail), and any bugs found and fixed.
6. **Live demo:** a walkthrough of the main user flows, including every dynamic feature.

## 9. Rules and Academic Integrity

- All code must be written by your group. Libraries and frameworks are allowed if cited.
- Copied projects, purchased code, or unattributed code will be treated as plagiarism and reported.
- Late submissions will not be accepted unless the instructor has approved an extension in advance.
- Absence from the Final Presentation without prior approval results in zero marks for the presentation for that member.
- Marks may be adjusted for individual members based on commit history, contribution tables, and performance in the Q&A (see section 11).

## 10. Detailed Rubrics

Each criterion has three levels. Markers may award marks between levels where the work falls in between.

### 10.1 Implementation Rubric (30 marks)

#### A. Review and Refine (3 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Project recap and changes (1) | 1: Concept restated clearly; all changes since the design stage listed with reasons | 0.5: Recap present but changes missing or unexplained | 0: No recap or no changes discussed |
| Selection of SRS requirements (2) | 2: Implemented requirements are mapped to the SRS, each with a justification; omitted requirements listed as future work | 1: Requirements listed but justification or future work missing | 0: No mapping to the SRS |

#### B. Front-End Implementation (9 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Fidelity to design (2) | 2: Matches wireframes, colour palette, and typography; deviations explained | 1: Minor undocumented deviations | 0: Little resemblance to the design |
| Pages and completeness (2) | 2: At least four working pages including Home; all links and buttons work | 1: Three pages, or several broken links | 0: Fewer than three pages |
| Responsiveness (2) | 2: Layout adapts cleanly to mobile, tablet, and desktop with no overflow or overlap | 1: Works well at two screen sizes only | 0: Fixed layout that breaks on small screens |
| Consistency and code quality (2) | 2: Semantic HTML5, external CSS, consistent navigation and styling, organised file structure | 1: Some inline styles, inconsistent navigation, or messy structure | 0: Disorganised, mostly inline or non-semantic markup |
| Accessibility (1) | 1: Alt text, form labels, sufficient contrast, and keyboard navigation all addressed | 0.5: Some accessibility practices applied | 0: None applied |

#### C. Dynamic Functionality (10 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Features implemented (4) | 4: At least two server-side features working end to end and matching the SRS | 2: Only one feature fully working, or two working partially | 0–1: No feature works end to end |
| Database integration (3) | 3: Data is stored and retrieved correctly; schema is sensible and structured | 1.5: Persistence works but schema is weak or some data is hardcoded | 0: No real database use |
| Correctness and validation (2) | 2: Server-side validation, handles invalid input and errors gracefully | 1: Basic validation only; some errors unhandled | 0: No validation; crashes on bad input |
| Code quality (1) | 1: Organised back-end code, readable, commented where needed, no secrets in the repository | 0.5: Works but poorly organised or minor issues | 0: Disorganised or secrets exposed |

#### D. Version Control and Team Collaboration (3 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Repository and commit history (1) | 1: All members have regular, meaningful commits with clear messages | 0.5: Commits are uneven across members or messages are vague | 0: Few commits, or most made by one member |
| Branching and collaboration (1) | 1: Branches or pull requests used and evidence of review or merging | 0.5: Some branching, mostly direct commits to main | 0: No branching or collaboration evidence |
| Contribution table (1) | 1: Accurate, specific, and consistent with the commit history | 0.5: Present but vague or partly inconsistent | 0: Missing or clearly inaccurate |

#### E. Report (5 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Completeness and accuracy (2) | 2: All seven sections present and accurate to the submitted project | 1: One or two sections missing or inaccurate | 0: Several sections missing |
| Evidence (2) | 2: Screenshots of all pages (desktop and mobile), database schema, and clear explanation of data flow | 1: Some evidence missing or unclear | 0: Little or no evidence |
| Organisation and writing (1) | 1: Well structured, clear, within the page limit | 0.5: Understandable but poorly organised or over length | 0: Hard to follow |

### 10.2 Final Presentation Rubric (30 marks)

#### A. Deployment (4 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Hosting and access (4) | 4: Publicly deployed, accessible, and works as in the demo; setup steps for others are clear | 2: Runs locally with clear setup instructions, or deployed with notable issues | 0: Cannot be run |

#### B. Architecture and Protocols (6 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Architecture diagram (2) | 2: Accurate diagram of client, server, database, and external services, explained clearly | 1: Diagram present but incomplete or partly inaccurate | 0: No diagram |
| HTTP methods and status codes (2) | 2: Correct use explained with at least three real request and response examples from the project | 1: Fewer examples, or explanation has errors | 0: Not explained |
| Request lifecycle (2) | 2: Clearly traces a user action from browser to server to database and back | 1: Partial or vague explanation | 0: Cannot explain |

#### C. Security (5 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Measures applied (3) | 3: At least three measures correctly implemented | 1.5: One or two measures implemented | 0: None implemented |
| Understanding of threats (2) | 2: Explains the threat each measure addresses and how it works | 1: Vague or partly correct explanation | 0: Cannot explain |

#### D. Performance and Accessibility (4 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Audit (2) | 2: Audit run and scores reported and interpreted | 1: Audit run but not interpreted | 0: No audit |
| Improvements (2) | 2: At least two improvements made with before and after results | 1: One improvement, or no before and after comparison | 0: No improvements |

#### E. Testing (5 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Test coverage (3) | 3: Test table covers every implemented SRS requirement with steps, expected and actual results | 1.5: Covers some requirements, or missing results | 0: No test table |
| Results and fixes (2) | 2: Failures identified, explained, and fixed or documented | 1: Results listed without analysis | 0: No analysis |

#### F. Presentation, Demo and Q&A (6 marks)

| Criterion | Meets fully | Partially meets | Does not meet |
|---|---|---|---|
| Live demo (2) | 2: Smooth walkthrough of all main flows and dynamic features | 1: Demo works with interruptions or skips features | 0: Demo fails or is missing |
| Clarity and time (2) | 2: Well organised, all members participate, within the time limit | 1: Uneven participation or poor timing | 0: Disorganised |
| Individual Q&A (2) | 2: Each member answers questions on the project accurately | 1: Some members struggle to explain their own work | 0: Cannot explain the project |

## 11. Individual Mark Adjustment

Group marks are awarded to the group. The instructor may scale an individual member's marks using the evidence below.

| Level of contribution | Evidence | Adjustment |
|---|---|---|
| Full | Regular commits, matches the contribution table, answers questions confidently | 100% of the group mark |
| Moderate | Fewer commits or contributions than the table claims, partial answers in Q&A | 75–99% of the group mark |
| Limited | Few commits, little understanding of the work in Q&A | 50–74% of the group mark |
| Minimal | Almost no commits or cannot explain any of the project | Below 50% of the group mark |

Members who feel the table misrepresents their work should tell the instructor before the Final Presentation.

---

# Part 2: Where Opportune stands (2026-12-03)

Checkpoint numbers (CP-nn) refer to [10-progress-tracker.md](10-progress-tracker.md).

## Summary

The technical core of both rubrics is covered. What is left is mostly evidence and paperwork (report, test table, Lighthouse run, diagram, contribution table), deployment, and a few checks (responsiveness, accessibility, validation) that have not been done yet.

## Implementation rubric (30 marks)

| Rubric | Marks | Status | What is behind it |
|---|---|---|---|
| A. Recap and SRS mapping | 3 | Partial | [02-features.md](02-features.md) has the requirement list and [08-decisions.md](08-decisions.md) has the changes. The report still has to map each requirement to done or future work, with a reason. |
| B. Front end | 9 | Mostly met | 9 React pages (minimum is 4, including Home), ported from the approved prototype and checked against it. Responsiveness and accessibility are not verified yet. |
| C. Dynamic features | 10 | Met, validation to confirm | Well over two features work end to end (Google sign-in, sync, category and status edits, CV upload, delete). The schema is structured and nothing is hardcoded. Server-side validation needs a check on every route. |
| D. Version control | 3 | Partial | Branches and merged PRs exist. Commit counts between the two members are uneven (about 21 and 8 at this point). There is no contribution table yet. |
| E. Report (4–6 pages, PDF) | 5 | Not started | Most of the content already exists in `docs/`. |

## Final presentation rubric (30 marks)

| Rubric | Marks | Status | What is behind it |
|---|---|---|---|
| Deployment | 4 | Not done | CP-42 and CP-43. |
| Architecture and protocols | 6 | Content ready, evidence missing | [04-architecture.md](04-architecture.md) and [05-api.md](05-api.md) cover it. We still need a diagram and three real request and response captures. |
| Security | 5 | Measures exist, not packaged | See the list below. |
| Performance and accessibility | 4 | Not done | No Lighthouse audit has been run. |
| Testing | 5 | Not done | Offline checks are in the handoff log, but there is no formal test table. |
| Demo and Q&A | 6 | Depends on preparation | Every member must be able to explain every part. |

## What is not fulfilled yet, and how to fix it

1. **Report.** Write it from the docs near CP-47: recap and SRS mapping (omitted requirements as future work), screenshots of every page on desktop and phone, schema and data flow, version control section, contribution table, lessons learned. Keep it to 6 pages.
2. **Contribution table and commit balance.** The remaining feature checkpoints (CP-32 to CP-36) should be shared so both members have commits on the front end and the server. Write the table last, so it matches `git log`.
3. **Responsiveness and accessibility (CP-45 and a pass before it).** `style.css` has only 2 `@media` rules, so test every page at phone, tablet and desktop widths. Alt text, labels and aria attributes appear on only a few pages. Check labels, focus outlines, contrast and tab order on every page.
4. **Lighthouse.** Run it on the live site, record the scores, make at least two fixes (for example labels, contrast, image or font loading, caching), and run it again. The rubric wants before and after numbers.
5. **Deployment (CP-42, CP-43).** The Google app is in testing mode, so only added test users can sign in. Add the instructor and the group as test users, or demo locally with clear setup steps (partial marks).
6. **Security package (CP-44).** Already in place: `httpOnly`, `sameSite` and `secure` session cookies; the OAuth `state` check; refresh tokens encrypted at rest; the read-only Gmail scope; every query filtered by `userId`; secrets in `.env`; no email text stored or logged. Present three of these with the threat each answers (session theft, CSRF, a leaked database, one user reading another's data). Confirm server-side validation and plain error messages on the edit, CV upload and delete routes.
7. **Test table.** One row per requirement: steps, expected result, actual result, pass or fail. Add bugs already found and fixed, such as the Gmail 403 on an unticked permission, the day-first date bug and the apply link that opened a homepage.
8. **Request and response examples.** Capture from the browser's Network tab: `GET /api/opportunities` (200), `PATCH /api/opportunities/:id` (200 and an error case), `POST /api/sync` (200), and a 401 case.
9. **Citations.** List every library and the embedding model in the README and the report, with licences: chrono-node, googleapis, express, mongoose, React, multer, pdf-parse, and the potion-base-8M embedding model.
10. **Design fidelity.** Keep a list of deviations from the approved design with reasons (for example the dropped by-type chart, the Maybe tab, the full email view).

## Risks to be ready for

- Search and sort run in the browser, not through database queries. The brief lists database-driven search only as an example, but be ready to explain why.
- There is no password login: Google sign-in replaces it. Say that this is why there is no password hashing, and that token encryption and session cookies are the equivalent measures.
- Individual Q&A can reduce marks. Each member must be able to explain the sorter, the sync and the security design line by line.

## Suggested order

CP-32 to CP-41 (features) → CP-42 and CP-43 (deploy) → responsive and accessibility fixes → Lighthouse before and after → CP-44 (security pass) → test table → report and contribution table → rehearsal.
