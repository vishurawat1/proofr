# Waypoint — Full-Stack AI Cold Outreach for Indian Startups

Waypoint is a full-stack, Mapped-inspired (`mpped.com`) cold-emailing platform built for breaking into high-velocity startups in India. It features a Mapped-style product landing page (`/`), salted PBKDF2 authentication (`/login`, `/register`) with 1-click Demo Workspace access, relational **SQLite (`node:sqlite`)** persistence, local PDF CV parsing, multi-signal founder ranking, batch email generation, live DNS MX/SPF/DMARC verification, safe test sending, and a Table/Kanban outreach CRM—requiring **zero paid API keys**.

## Full-Stack Architecture & Routes

- **Landing Page (`/`)**: Mapped-inspired sky hero, interactive 3-step live product showcase, ecosystem badges, and architecture overview.
- **Auth (`/login`, `/register`)**: Full Sign Up & Sign In with per-user salted PBKDF2 password hashing (`node:crypto`), HTTP-only HMAC-SHA256 signed session cookies, and 1-click **Demo Candidate (Aarav Mehta · IIT Bombay)** login.
- **Full-Stack Workspace (`/app`)**:
  - **Overview (Command Center)**: Funnel KPIs, uncontacted high-match founder queue, live SQLite activity feed, and sector distribution.
  - **1. Background**: Drag-and-drop PDF/TXT CV parsing via `unpdf`, quick prompts, and live **"What Waypoint read"** fact extraction panel.
  - **2. People**: 44 founders across 35 curated Indian startups ranked across 6 weighted dimensions + TF-IDF similarity, with **Shortlist bookmarks** and **Batch Generate Emails** multi-select.
  - **3. Review & Send**: Split-pane Composer + Profile View with highlighted shared-connection hooks, **60-second Proof-of-Work Teardown** insertion, **Day 4 / Day 9 Follow-up Sequences**, **Fact Grounding Audit**, optional local **Ollama (`llama3.2`)**, live DNS MX verification, `.eml` export, and **Safe Test Send** via Ethereal SMTP sandbox or session-only custom SMTP.
  - **4. Outreach CRM**: Switch between **Table View** and **Kanban Pipeline Board** (`Drafted`, `Reviewed`, `Test Sent`, `Replied`, `Coffee Chat`), edit notes, and **Export CSV**.
  - **Startup DB & Lab**: Browse 35 live-MX-verified Indian startups, **Add Custom Indian Startups** (persisted to SQLite with live DNS MX check), test any domain in the **Live Email Finder & DNS Verifier**, and simulate scaling costs with the **Interactive Cost Calculator**.

## Relational SQLite Schema (`src/lib/db.ts`)

Backed by Node's built-in `node:sqlite` (`data/waypoint.db`, with automatic JSON fallback on older Node or read-only serverless hosts):
- `users` — Salted PBKDF2 credentials & demo flag
- `profiles` — Parsed resume text, answers, and extracted facts per user
- `outreach_records` — Full email drafts, statuses, Ethereal preview links, and notes
- `bookmarks` — Shortlisted founders per user
- `custom_entries` — User-added Indian startups & founders with live DNS telemetry
- `activity_events` — Timestamped workspace audit log

## Quick Start (Zero API Keys Needed)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Launch Live Demo Workspace** (or register your own account).

### Optional: Local Open-Source LLM (Ollama)

```bash
ollama pull llama3.2
ollama serve
```

Waypoint auto-detects `http://localhost:11434` and surfaces an **Ollama LLM** toggle in the Review header.

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Production build (`next build`)
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint
- `node scripts/verify-domains.mjs` — Run live DNS MX & SPF verification across all 35 curated domains

## Safety & Terms Notice

- **Zero API keys** are committed or required.
- **Real founders are never emailed** from this tool (`POST /api/send-test-email` enforces a server-side `403` guard against sending to any founder address in the database).
