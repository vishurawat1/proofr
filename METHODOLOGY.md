# Methodology Document — Waypoint (Cold Outreach for Indian Startups)

> **Copy-paste instructions for Google Docs:** Open a new Google Doc, paste the content below (or import this Markdown file), set sharing to **"Anyone with the link can view"**, and submit the link in the Tally form.

---

## Approach

Mapped (`mpped.com`) solves a high-friction cold-outreach problem in investment banking recruiting: candidates know they need to network before applications open, but finding alumni or shared threads across thousands of profiles and writing tailored, non-generic emails takes hours. Mapped compresses this into four tight steps: extract structured facts from a CV + short answers, rank targets by shared ground, show a split-pane profile + email draft with the shared connection highlighted, and track outreach.

I translated this workflow from US investment banking to **early- and growth-stage startups in India**, where hiring for Founding Full-Stack Engineers happens through high-agency cold outreach to founders rather than structured campus cycles. Rather than stopping at a single-page prototype, I engineered Waypoint as a complete **full-stack application with zero API keys required**:

1. **Product Landing & Multi-User Auth (`/`, `/login`, `/register`):** A Mapped-inspired landing page with an interactive 3-step stage, salted PBKDF2 authentication, HTTP-only HMAC-signed session cookies, and a 1-click Demo Workspace (`Aarav Mehta · IIT Bombay`).
2. **Background Intake & Live Fact Extraction:** A drag-and-drop PDF/TXT CV uploader (`unpdf`) paired with personal prompts and a live *"What Waypoint read"* sidebar synced to SQLite.
3. **Command Center, Multi-Signal Ranking & Batch Generation:** An overview dashboard with live DB activity logs, 6-dimension founder ranking, shortlist bookmarks, and multi-select batch draft generation.
4. **Split-Pane Review, Proof-of-Work Teardowns & Follow-Up Sequences:** Users see *why* a founder ranked #1 right next to a concise (<115-word) draft with highlighted shared hooks, a Fact Grounding Audit, 1-click 60-second Proof-of-Work teardown insertion, and Day 4 / Day 9 follow-ups.
5. **Safe Test Sending, Kanban CRM & Custom Startup Onboarding:** A server-enforced `403` safety guard blocks emailing real founders while supporting real SMTP test sends via Ethereal or session-only user SMTP, a Table/Kanban CRM with CSV export, and live DNS-checked custom startup onboarding.

---

## Data sourcing

Rather than scraping LinkedIn or violating any site's Terms of Service, I manually curated and cross-verified a database of **35 Indian startups** and **44 founders** from public primary sources:

- **Public startup directories & official company pages:** Y Combinator's public company directory (`ycombinator.com/companies`), official startup websites, engineering blogs, and public GitHub organizations.
- **Public investor portfolio disclosures & interviews:** Elevation Capital, Lightspeed, Peak XV, Accel, Blume Ventures, Inc42, and public founder interviews/podcasts (e.g., Founder Thesis, AI Engineer Summit) to verify founder colleges, prior companies, and technical domains.
- **Live DNS verification:** Every startup domain in the database was checked directly against public DNS (`dns.resolveMx` and `dns.resolveTxt`) using `scripts/verify-domains.mjs` to confirm real, active mail infrastructure.

**Selection criteria ("startups in India I would want to work at"):**
I filtered for engineering-led, high-velocity teams across **7 sectors** (*AI & Agents, DevTools & Infra, Fintech, B2B SaaS, Consumer & D2C, DeepTech & EV, Health & Bio*) and **6 Indian hubs** (*Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai, Pune*) where a Founding Full-Stack / Product Engineer has high ownership—ranging from YC-backed seed teams (Composio, Bolna, Clueso, Rowboat Labs, Dodo Payments, Swipe) to category-defining India-born technical leaders (Sarvam AI, Postman, Hasura, Appsmith, Juspay, Razorpay, Pixxel, Exponent Energy).

---

## Email-finding method

Finding and verifying founder emails reliably—without expensive enrichment SaaS—relies on a 4-stage waterfall:

1. **Public Source Discovery ($0):** Check public GitHub commit metadata (`@domain` in OSS repos like Composio, Portkey, Supermemory, Appsmith, Rowboat), team/press pages, YC launch posts, and speaker bios first.
2. **Corporate Domain & Pattern Permutation ($0):** Normalize the founder's name and generate standard startup email permutations ordered by observed Indian startup frequency:
   - `{first}@{domain}` (most common at <100-person startups, e.g. `karan@composio.dev`)
   - `{first}.{last}@{domain}` (common at larger or multi-founder orgs)
   - `{f}{last}@{domain}` and `{first}{l}@{domain}` (fallbacks)
3. **Live DNS Hygiene & Mail Provider Fingerprinting ($0):** Query `MX`, `SPF`, and `_dmarc` TXT records directly via Node's `dns/promises`. Running this across all 35 startups in the repo revealed real infrastructure differences—for example, `atomicwork.com` routes through **Microsoft 365** (`atomicwork-com.mail.protection.outlook.com`), `portkey.ai` uses **Proofpoint** (`pphosted.com`), `supermemory.ai` uses **Cloudflare Email Routing** (`route1-3.mx.cloudflare.net`), and the majority use **Google Workspace** (`aspmx.l.google.com` or `smtp.google.com`), while `bolna.ai` currently lacks an SPF record.
4. **Selective Verification & Catch-All Handling:** Check RFC-5322 syntax, filter role aliases (`info@`, `careers@`) and disposable domains, and—when sending in production—run a cautious SMTP `RCPT TO` probe (never sending an email body) or batch-verify via low-cost APIs to flag **catch-all domains** (~25–35% of startups accept any address at SMTP time, so they are labeled honestly as *Pattern Estimate* rather than falsely marked 100% verified).

**Cost per 1,000 founders:**
- **Frugal Self-Built Pipeline (Public OSS/GitHub + DNS MX/SPF + Selective Probe / MillionVerifier):** **$0.00 – $1.50 per 1,000 founders** (DNS checks are free; selective bulk verification via MillionVerifier/Reoon is ~$0.40–$1.00 per 1k).
- **Commercial Enrichment Waterfall (Apollo / Hunter / ZeroBounce):** **$35 – $95 per 1,000 founders** due to per-credit enrichment and verification fees.

---

## Matching and personalisation

**Ranking Algorithm (Deterministic Multi-Signal + Lexical Similarity):**
Each `(UserProfile, Founder, Startup)` pair is scored from 35 to 99 across six weighted, interpretable dimensions plus a full-text TF-IDF cosine bonus:
- **Education / Campus Network (up to +30 pts):** Exact institution match (e.g., IIT Bombay ↔ IIT Bombay) scores +30; sister campus network (e.g., IIT ↔ IIT, BITS ↔ BITS, NIT ↔ NIT) scores +16.
- **Past Company / Ecosystem Overlap (up to +26 pts):** Shared past employer (e.g., Postman, Google, Razorpay, Freshworks, Microsoft, BrowserStack) scores +26; shared YC ecosystem scores +14.
- **Domain & Thesis Fit (up to +18 pts):** Matches user target sectors to startup sector (with partial credit for adjacent AI ↔ DevTools overlap).
- **Tech Stack Alignment (up to +18 pts):** Intersection of user skills (TypeScript, Next.js, Python, Go, Rust, WebRTC, AI Agents) and the startup's stack.
- **City / Hub Proximity (+9 pts):** Shared Indian startup hub (Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai).
- **Builder & Extracurricular Signals (up to +15 pts):** Shared outside-work signals (open source, hackathons, indie hacking, running/cycling, chess).
- **Semantic TF-IDF Cosine Bonus (up to +22 pts):** Captures nuanced overlap across the full CV text, founder bio, and startup description.

**Keeping Emails True and Personal:**
- **Fact-Constrained Generation:** The composer never invents metrics, fake mutual acquaintances, or unverified company news. Every email is strictly constructed from extracted `UserProfile.facts` and verified `Startup` / `Founder` fields.
- **Under 115 Words, 3 Selectable Angles:** Users can switch between *Shared Connection*, *Product Note*, and *Founding Role* angles.
- **Visual Connection Highlight + Fact Grounding Audit:** Just like Mapped, the sentence referencing the primary shared hook is highlighted in the preview, and an expandable **Fact Grounding Audit** lists the exact resume/database evidence behind every claim.

---

## Tools and AI used

To satisfy the **zero API keys** requirement while keeping quality high:
- **PDF & Text Parsing:** `unpdf` (serverless PDF.js build) extracts resume text locally in Node.js at $0 cost, paired with a domain-tuned Indian startup NER/rule extractor (`src/lib/resume-parser.ts`) covering Indian universities (IITs, NITs, BITS, IIITs, IIMs, DU, Anna Univ), Indian tech employers, stacks, and extracurricular signals.
- **Matching & Grounded Drafting:** Custom deterministic NLP + TF-IDF similarity scorer (`src/lib/matcher.ts`) and grounded template-composition engine (`src/lib/email-generator.ts`) that runs in <10 ms with zero external API keys.
- **Optional Local Open-Source LLM (Ollama):** If the user runs `ollama serve` locally with `llama3.2`, `/api/ollama-status` auto-detects it and enables an **Ollama LLM** toggle for natural-language paraphrasing with strict JSON output and automatic fallback to the deterministic engine.
- **AI Coding Workflow:** Built using Antigravity (agentic coding assistant) for rapid iteration, live DNS verification scripting, and Next.js / TypeScript verification.

---

## Tech stack and architecture

- **Framework:** **Next.js 16.5 (App Router) + React 19 + TypeScript + Tailwind CSS v4** — powers the marketing landing page (`/`), auth pages (`/login`, `/register`), full-stack workspace (`/app`), and 14 API Route Handlers.
- **Database & Auth (`src/lib/db.ts`, `src/lib/auth.ts`):**
  - Built-in **`node:sqlite` (`DatabaseSync` with WAL mode)** storing 6 relational tables (`users`, `profiles`, `outreach_records`, `bookmarks`, `custom_entries`, `activity_events`) with an automatic JSON/memory fallback on older Node runtimes or read-only serverless filesystems.
  - Per-user salted **PBKDF2** password hashing (`node:crypto`) and **HMAC-SHA256** signed HTTP-only session cookies.
- **API Route Handlers (`src/app/api/`):**
  - `POST /api/auth/{register,login,logout,demo}` — Account creation, sign-in, and 1-click demo workspace login
  - `GET/PUT /api/workspace`, `POST /api/bookmarks`, `POST /api/custom-startups` — User workspace hydration, profile persistence, shortlisting, and custom startup onboarding with live DNS verification
  - `POST /api/parse-resume`, `POST /api/match` — Multipart PDF (`unpdf`) extraction and multi-signal founder ranking
  - `POST /api/generate-email`, `POST /api/generate-batch` — Single & batch grounded draft generation with follow-up sequences and optional local Ollama
  - `POST /api/verify-email` — Live Node `dns/promises` MX, SPF, DMARC, and email pattern check
  - `POST /api/send-test-email` — Safe test-only SMTP delivery via **Nodemailer** (Ethereal zero-config sandbox or session-only user SMTP) with a `403` block on real founder addresses
  - `GET/POST/PATCH /api/outreach` — Pipeline CRM persistence and status transitions
- **Why this stack:** Zero native C++ build dependencies (using Node's native `node:sqlite` instead of `better-sqlite3` avoids `node-gyp` build failures), zero paid SaaS dependencies, and sub-second local startup.

---

## Costs

| Component | Current Assignment Cost | At Scale (10,000 Users / 100k Emails/mo) |
|---|---|---|
| **Web Hosting (Vercel / Fly.io)** | **$0 / month** (Hobby / local) | ~$20–$50 / month (Pro tier / autoscaled Node containers) |
| **Database (JSON + Postgres/Supabase at scale)** | **$0 / month** (static curated TS + JSON/localStorage) | ~$25 / month (Managed Postgres with `pgvector` for semantic matching) |
| **CV Parsing & Ranking** | **$0 / month** (`unpdf` + local TF-IDF/rules) | ~$10–$30 / month (CPU compute; optional self-hosted `bge-small` embeddings) |
| **LLM Drafting** | **$0 / month** (Deterministic Grounded Composer / Local Ollama) | ~$15–$40 / month (Self-hosted vLLM Llama-3.1-8B or open-weight Groq/Together batching, ~$0.05/1k drafts) |
| **Email Discovery & Verification** | **$0 / month** (OSS sourcing + Node DNS MX/SPF) | ~$0.40–$1.00 per 1k founders (bulk SMTP verification) |
| **Transactional Sending** | **$0 / month** (Ethereal / User's own Gmail OAuth) | $0 (Gmail/Outlook OAuth sends directly from the user's own mailbox, matching Mapped's deliverability model) |

---

## Limitations and trade-offs

1. **Database Size vs. Verification Depth (35 startups / 44 founders):** I chose a high-signal, live-DNS-verified sample of 35 startups rather than scraping thousands of stale Crunchbase rows. Adding 500+ startups is straightforward via the typed `Startup` / `Founder` schema.
2. **Deterministic + Optional Ollama vs. Mandatory Cloud LLM:** Requiring an OpenAI/Anthropic key breaks out-of-the-box evaluation. The deterministic grounded composer guarantees $0 cost, <10 ms latency, and zero hallucinations, at the trade-off of slightly more structured phrasing compared to a frontier LLM unless local Ollama is running.
3. **Catch-all Domains & SMTP Port 25 Blocking:** Residential/cloud IPs often block outbound TCP port 25, and ~30% of startup domains are catch-all. Therefore `/api/verify-email` verifies live DNS MX/SPF/DMARC cleanly without fragile port-25 sockets, and clearly labels inferred emails as MX-verified patterns rather than claiming 100% inbox-level certainty.
4. **No Real-Time Gmail OAuth Sync Yet:** Outreach status updates (`Replied`, `Coffee Chat`) are tracked manually in the Outreach tab rather than auto-detected from Gmail threads.

---

## Beyond the product

If I were building Waypoint as a founding engineer/product owner beyond Mapped:

1. **Trigger-Based "Why Now" Signals:** Instead of static bios, ingest real-time Indian startup triggers—new seed announcements, GitHub releases, YC Demo Day launches, or a founder posting *"hiring founding engineers"* on X/LinkedIn—and automatically surface the highest-intent 24-hour window in the email opener.
2. **Proof-of-Work Mini-Artifacts:** Generic resumes underperform for Indian startups. Add a 1-click **"Attach 60-Second Teardown / PR"** workflow that generates a structured product or performance teardown of the startup's public app/docs to include alongside the email.
3. **Gmail / Outlook OAuth Thread Sync & Deliverability Guardrails:** Send directly from the user's real Gmail via OAuth (avoiding shared-domain spam penalties), enforce daily warm-up caps (e.g., max 10–15 tailored emails/day), and auto-update the Outreach Tracker when a founder replies.
4. **Shared Warm-Intro Graph & Community Loop (Proofr Synergy):** For a community like Proofr, opt-in alumni and fellows who already work at target startups can flag *"I can forward this internally"*—turning cold outreach into warm community-backed referrals at scale.
5. **Engineering for Scale:** Move curated startups into Postgres + `pgvector` for hybrid BM25 + dense embedding retrieval (`bge-small-en-v1.5`), run periodic background DNS/team-page refresh workers (BullMQ/Inngest), and add automated bounce-rate feedback to dynamically learn each domain's true email pattern (`{first}` vs `{first}.{last}`).
