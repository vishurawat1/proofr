# Methodology Document — Waypoint (Cold Outreach for Indian Startups)

## Approach

Mapped (`mpped.com`) solves a specific recruiting problem: students and candidates know cold outreach works, but digging through hundreds of profiles to find shared ground and writing personal emails takes forever. Mapped breaks it down into four clean steps: pull facts from a resume and a few short answers, rank people by what you have in common, show the person's profile right next to a personalized draft with the shared thread highlighted, and track replies.

I took that same flow and built **Waypoint** for **Indian startups** instead of US investment banking. With Indian startups, hiring for early full-stack or founding engineer roles is rarely about formal job portals—a sharp email to a founder with real shared context gets you a call.

Instead of building a thin frontend mockup, I built a working full-stack app with zero API keys required:
- Landing page (`/`), login/signup (`/login`, `/register`) with a 1-click demo workspace (`Aarav Mehta · IIT Bombay`).
- Local PDF resume upload and live fact extraction (`1. Background`).
- Multi-signal founder ranking with shortlisting and batch email generation (`2. People`).
- Split-pane email review + founder profile view with a Fact Grounding Audit, 60-second teardown note toggle, and Day 4 / Day 9 follow-up drafts (`3. Review`).
- Safe test sending (never emails real founders—delivers to your own inbox via Ethereal SMTP or your own SMTP) and a Table/Kanban outreach tracker (`4. Outreach`).
- Startup DB & live DNS email verification lab where you can also add custom startups (`Startup DB`).

## Data sourcing

I did not scrape LinkedIn or any site against its terms. I curated **35 Indian startups and 44 founders** manually from public primary sources:
- Y Combinator's public company directory (`ycombinator.com/companies`)
- Official company websites, team pages, and public GitHub organizations
- Public investor announcements and founder interviews (Elevation Capital, Lightspeed, Peak XV, Accel, Blume Ventures)

After collecting the companies, I ran a live Node DNS script (`scripts/verify-domains.mjs`) across all 35 domains to check real MX and SPF records: 32 use Google Workspace, 1 uses Microsoft 365 (`atomicwork.com`), and 2 use Proofpoint/Cloudflare Email Routing (`portkey.ai`, `supermemory.ai`).

**How I chose startups I would actually want to work at:**
I skipped agencies and generic outsourcing shops and focused on product-led engineering teams across 7 sectors (AI & Agents, DevTools & Infra, Fintech, B2B SaaS, Consumer & D2C, DeepTech & EV, Health & Bio) and 5 hubs (Bengaluru, Mumbai, Delhi NCR, Chennai, Hyderabad). I mixed fast-moving seed/YC teams where an early engineer owns whole features (Composio, Maxim AI, Portkey, Smallest.ai, Bolna, Supermemory, Clueso, Rowboat Labs, Dodo Payments, Swipe) with strong technical Indian companies (Sarvam AI, Emergent, Nurix AI, Hasura, Appsmith, Postman, BrowserStack, Razorpay, Juspay, Setu, Pixxel, Exponent Energy).

## Email-finding method

My email-finding and verification pipeline runs in four steps (implemented in `src/lib/email-verifier.ts` and `/api/verify-email`):

1. **Public sources first ($0):** Check public GitHub commit metadata in open-source repos (useful for devtool startups like Composio, Portkey, Supermemory, Appsmith, Rowboat), company press/team pages, and YC launch threads.
2. **Corporate pattern permutation ($0):** Normalize the founder's name and company domain to rank common startup formats:
   - `first@domain` (most common at sub-100 person Indian startups)
   - `first.last@domain`
   - `flast@domain` and `firstl@domain`
3. **Live DNS checks ($0):** Query `MX`, `SPF`, and `_dmarc` TXT records directly with Node `dns/promises` to verify the domain accepts mail, detect the mail provider, and filter out role aliases (`info@`, `careers@`) or disposable domains.
4. **SMTP verification & catch-all handling:** At scale, run an SMTP `RCPT TO` check (or bulk verifier) before sending to reduce bounces. Roughly 25–35% of startup domains are catch-all (they accept every address at SMTP time), so you cannot prove those 100% without sending—Waypoint labels inferred addresses honestly as MX-verified patterns or pattern estimates rather than pretending they are 100% confirmed.

**Cost per 1,000 founders:**
- **DIY pipeline (public OSS/GitHub + pattern permutations + local DNS MX/SPF + selective MillionVerifier/Reoon for SMTP/catch-all checks):** **$0.00 to $1.50 per 1,000 founders**.
- **Commercial tools (Apollo / Hunter / ZeroBounce):** **$35 to $95 per 1,000 founders**.

## Matching and personalisation

**How ranking works (`src/lib/matcher.ts`):**
Every founder is scored between 35 and 99 using six transparent signals plus a full-text TF-IDF cosine similarity bonus:
- **College / Campus Network (up to +30 pts):** Exact match (e.g., IIT Bombay to IIT Bombay) gets +30; same campus family (IIT-to-IIT, BITS-to-BITS, NIT-to-NIT) gets +16.
- **Past Company Overlap (up to +26 pts):** Shared prior company (e.g., Razorpay, Postman, Google, Freshworks, Microsoft, BrowserStack) gets +26; shared YC ecosystem gets +14.
- **Domain Fit (up to +18 pts):** Matches user's target sectors to the startup's sector (with partial credit for AI <-> DevTools overlap).
- **Tech Stack Match (up to +18 pts):** Overlapping languages/frameworks (TypeScript, Next.js, Python, Go, Rust, WebRTC, AI Agents).
- **City / Hub (+9 pts):** Same city hub (Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai).
- **Outside Work & Interests (up to +15 pts):** Shared builder or personal signals (open source, hackathons, indie hacking, running/cycling, chess).
- **TF-IDF Cosine Bonus (up to +22 pts):** Picks up softer overlap between the user's CV text and the founder/startup bio.

**Keeping every email true and personal (`src/lib/email-generator.ts`):**
- Emails are kept short (around 85–115 words) across three selectable angles (*Shared Connection*, *Product Note*, *Founding Role*).
- The composer is strictly constrained to extracted facts from the user's CV/answers and verified fields from the startup/founder record—it never invents fake mutual friends, metrics, or news.
- Just like Mapped, the sentence mentioning the shared hook is highlighted in the preview, and a **Fact Grounding Audit** panel shows the exact resume/database source for every claim in the email.

## Tools and AI used

- **Antigravity:** Used as my coding agent to design the architecture, build the Next.js routes and React components, write the live DNS verification script, and run TypeScript/ESLint/build checks.
- **Local CV parsing & NLP (no API keys):**
  - `unpdf` (serverless PDF.js) to extract text from uploaded PDFs locally in Node.js.
  - Custom rule/entity extractor (`src/lib/resume-parser.ts`) tuned for Indian colleges, tech stacks, Indian startups/employers, and outside interests.
  - Deterministic TF-IDF + multi-signal matcher (`src/lib/matcher.ts`) and grounded email composer (`src/lib/email-generator.ts`).
- **Optional Local Open-Source LLM (Ollama):** `/api/ollama-status` checks if `localhost:11434` is running locally. If `llama3.2` is available, users can toggle **Ollama LLM** in the composer to paraphrase drafts locally at $0 cost, falling back to the grounded composer if Ollama isn't running.

## Tech stack and architecture

- **Frontend:** Next.js 16.5 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide icons. Pages include `/` (landing), `/login`, `/register`, and `/app` (Overview, Background, People, Review, Outreach Table/Kanban, Startup DB & Lab).
- **Backend API Routes (`src/app/api/`):**
  - `auth/{register,login,logout,demo}` — Salted PBKDF2 password hashing (`node:crypto`) and HMAC-SHA256 signed HTTP-only cookies.
  - `workspace`, `bookmarks`, `custom-startups` — Profile sync, founder shortlisting, and adding custom startups with live DNS checks.
  - `parse-resume`, `match`, `generate-email`, `generate-batch` — PDF extraction, ranking, single & batch email drafting.
  - `verify-email`, `send-test-email`, `outreach` — Live DNS MX/SPF/DMARC checks, safe test-only SMTP sending (`nodemailer` via Ethereal sandbox or session-only user SMTP, with a `403` guard blocking real founder emails), and outreach CRM CRUD.
- **Database (`src/lib/db.ts`):** Node's built-in `node:sqlite` (`DatabaseSync` in WAL mode) storing 6 tables (`users`, `profiles`, `outreach_records`, `bookmarks`, `custom_entries`, `activity_events`) in `data/waypoint.db`, with an automatic JSON/memory fallback on older Node versions or read-only serverless hosts.
- **Why this stack:** One TypeScript codebase, zero C++ native compile issues (`node:sqlite` instead of `better-sqlite3`), zero external paid services, and fast startup anywhere with `npm install && npm run dev`.

## Costs

- **Current assignment cost:** **$0/month** across hosting (local or Vercel Hobby), database (`node:sqlite`), PDF parsing (`unpdf`), matching/drafting (local rules + optional Ollama), DNS verification (`node:dns`), and test sends (Ethereal SMTP).
- **At scale (e.g., 10,000 active users / 100k emails/month):**
  - **Hosting + Compute:** ~$20–$50/month (Vercel Pro or containerized Node)
  - **Database:** ~$25/month (Managed Postgres + `pgvector`)
  - **Open-Source LLM Inference:** ~$15–$40/month (self-hosted Llama-3.1-8B via vLLM or open-weight API batching, ~\$0.05 per 1,000 drafts)
  - **Bulk Email Verification:** ~$0.40–$1.00 per 1,000 new founder emails
  - **Email Sending:** $0 (send directly through each user's Gmail/Outlook OAuth, which is also much better for deliverability than a shared bulk domain)

## Limitations and trade-offs

1. **Curated 35 startups / 44 founders vs. scraping 5,000 rows:** I chose a smaller, manually verified sample with live-checked domains over noisy scraped data. Scaling the database later is straightforward using the same typed schema.
2. **Deterministic grounded composer vs. cloud LLMs:** Skipping OpenAI/Anthropic keys guarantees $0 cost, <10 ms drafts, and zero hallucinations, though prose is slightly more structured than a frontier model unless local Ollama is running.
3. **Catch-all domains & port 25 limits:** Many residential and cloud networks block outbound port 25, and ~30% of startups use catch-all mail servers. So the app checks DNS MX/SPF/DMARC cleanly without fragile port-25 probes and stays honest about pattern confidence.
4. **Manual reply tracking:** Without Gmail OAuth connected yet, moving a founder to *Replied* or *Coffee Chat* in the Kanban board is manual.

## Beyond the product

If I were building Waypoint as the founder/product owner beyond Mapped:

1. **Timing triggers ("why now"):** Instead of static bios, watch for live triggers—a startup just closed a seed round, pushed a big open-source release, or a founder tweeted "looking for a founding engineer"—and push those founders to the top that week.
2. **Proof-of-work attachments:** Cold emails convert much better when you attach work, not just a CV. I'd build a workflow to generate and attach a concise 60-second product teardown, bug report, or mini prototype PR tailored to the startup's live app (I included an early version of this with the *60-sec Teardown Note* toggle).
3. **Gmail/Outlook OAuth & healthy send pacing:** Let users send straight from their real inbox with daily warm-up caps (10–15 tailored emails/day) and auto-sync replies/bounces into the Kanban tracker.
4. **Community warm-intro layer (Proofr fit):** In a talent community like Proofr, members already working at target startups could opt in as internal forwarders when a strong candidate matches their company—turning cold emails into warm referrals.
5. **Scaling the engine:** Move startups into Postgres + `pgvector` for hybrid BM25 + dense embedding search (`bge-small-en-v1.5`), run scheduled background refresh jobs for team pages and MX records, and learn each startup's real email pattern automatically from bounce telemetry.
