"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Database,
  FileText,
  GraduationCap,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const ECOSYSTEM_PILLS = [
  "IIT Bombay",
  "IIT Madras",
  "IIT Delhi",
  "IIT Roorkee",
  "BITS Pilani",
  "Y Combinator India",
  "Peak XV",
  "Lightspeed",
  "Elevation Capital",
  "Bengaluru",
  "Mumbai",
  "Delhi NCR",
];

export function LandingPage() {
  const router = useRouter();
  const [activeScene, setActiveScene] = useState<0 | 1 | 2>(0);
  const [launchingDemo, setLaunchingDemo] = useState(false);

  async function handleLaunchDemo() {
    setLaunchingDemo(true);
    try {
      await fetch("/api/auth/demo", { method: "POST" });
      router.push("/app");
    } finally {
      setLaunchingDemo(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f5f8] text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight text-slate-900">
              Waypoint
            </span>
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
              India Startups
            </span>
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a href="#how" className="hover:text-slate-900">
              How it works
            </a>
            <a href="#stack" className="hover:text-slate-900">
              Full-stack architecture
            </a>
            <a href="#database" className="hover:text-slate-900">
              Startup DB
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Sign in
            </Link>
            <button
              type="button"
              onClick={handleLaunchDemo}
              disabled={launchingDemo}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              {launchingDemo ? "Opening..." : "Try it out"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* Mapped-inspired Sky Hero */}
        <section
          aria-labelledby="hero-title"
          className="relative overflow-hidden border-b border-slate-200/80 bg-[radial-gradient(ellipse_at_top,_#dbeafe_0%,_#eff6ff_42%,_#f3f5f8_85%)] px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24"
        >
          <div className="mx-auto max-w-4xl text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-blue-800 shadow-xs backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              Built in the spirit of Mapped · Tailored for Indian Startups · Zero API Keys
            </div>

            <h1
              id="hero-title"
              className="text-4xl sm:text-6xl font-bold tracking-tight text-slate-950 leading-[1.08]"
            >
              AI-Powered Outreach for{" "}
              <span className="text-blue-700">Indian Startup</span> Recruiting
            </h1>

            <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              <strong>Waypoint</strong> extracts facts from your CV, ranks founders across
              35 curated Indian startups by shared campus, past companies, and stack, and
              drafts grounded cold emails you review, test-send, and track end to end.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleLaunchDemo}
                disabled={launchingDemo}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm sm:text-base font-semibold text-white shadow-md hover:bg-slate-800"
              >
                {launchingDemo ? "Loading Workspace..." : "Launch Live Demo Workspace"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm sm:text-base font-semibold text-slate-800 shadow-xs hover:bg-slate-50"
              >
                Create Personal Account
              </Link>
            </div>

            {/* Ecosystem strip */}
            <div className="pt-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Curated founder networks &amp; hubs covered
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {ECOSYSTEM_PILLS.map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full border border-slate-200/90 bg-white/80 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 3-Step Mapped-Style Showcase */}
        <section id="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mb-10 text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              From a PDF resume to booked founder chats
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Click any step below to preview the exact full-stack workflow inside Waypoint.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Step Selector */}
            <div className="space-y-3 lg:col-span-5">
              {[
                {
                  idx: 0 as const,
                  num: "1",
                  title: "Add your background",
                  desc: "Upload a PDF CV (parsed locally via unpdf) and answer quick prompts. Watch structured facts populate live.",
                },
                {
                  idx: 1 as const,
                  num: "2",
                  title: "Find the right founders",
                  desc: "See 37 founders across 35 Indian startups ranked by shared college, ex-employers, tech stack, and hobbies.",
                },
                {
                  idx: 2 as const,
                  num: "3",
                  title: "Review, test-send & track",
                  desc: "Inspect full founder profiles beside grounded drafts with highlighted shared hooks, live DNS MX checks, and CRM tracking.",
                },
              ].map((step) => {
                const active = activeScene === step.idx;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveScene(step.idx)}
                    className={`w-full text-left rounded-2xl border p-5 transition-all ${
                      active
                        ? "bg-white border-blue-300 shadow-md ring-1 ring-blue-100"
                        : "bg-white/60 border-slate-200 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          active
                            ? "bg-blue-700 text-white"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {step.num}
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {step.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interactive Preview Stage */}
            <div className="card-surface p-6 lg:col-span-7 min-h-[370px] flex flex-col justify-between">
              {activeScene === 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="text-sm font-bold text-slate-900">
                      What Waypoint read
                    </span>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      Local PDF Extraction
                    </span>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 leading-relaxed">
                    &ldquo;I ship{" "}
                    <mark className="rounded bg-sky-100 px-1 text-sky-900 font-medium">
                      open-source devtools
                    </mark>{" "}
                    on weekends, run 10Ks around Powai, and interned at{" "}
                    <mark className="rounded bg-sky-100 px-1 text-sky-900 font-medium">
                      Razorpay
                    </mark>{" "}
                    while studying CS at{" "}
                    <mark className="rounded bg-sky-100 px-1 text-sky-900 font-medium">
                      IIT Bombay
                    </mark>
                    .&rdquo;
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {[
                      ["School", "IIT Bombay"],
                      ["Experience", "Razorpay"],
                      ["Stack", "TypeScript · Next.js · Python"],
                      ["Signal", "Open Source · Hackathons"],
                    ].map(([k, v]) => (
                      <div
                        key={k}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2"
                      >
                        <span className="text-slate-400 block text-[11px]">{k}</span>
                        <span className="font-semibold text-slate-900">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeScene === 1 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="text-sm font-bold text-slate-900">
                      People — Ranked for you
                    </span>
                    <span className="text-xs text-slate-500">
                      37 Indian Startup Founders
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs">
                    {[
                      ["1", "Karan Vaidya", "Composio (Seed)", "IIT Bombay", "99%"],
                      ["2", "Pratyush Kumar", "Sarvam AI (Series A)", "IIT Bombay", "94%"],
                      ["3", "Harshil Mathur", "Razorpay", "Razorpay + Stack", "91%"],
                      ["4", "Dhravya Shah", "Supermemory (Seed)", "Open Source + Stack", "88%"],
                    ].map(([rk, nm, co, conn, sc]) => (
                      <div
                        key={nm}
                        className="flex items-center justify-between py-2.5 gap-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-slate-400 w-4">{rk}</span>
                          <div>
                            <p className="font-semibold text-slate-900">{nm}</p>
                            <p className="text-[11px] text-slate-500">{co}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            {conn}
                          </span>
                          <span className="rounded bg-blue-50 px-2 py-0.5 font-bold text-blue-700">
                            {sc}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeScene === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Karan Vaidya · Co-founder at Composio
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        karan@composio.dev · Google Workspace MX Verified
                      </p>
                    </div>
                    <GraduationCap className="h-4 w-4 text-blue-600" aria-hidden="true" />
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-800 space-y-2">
                    <p className="font-semibold text-slate-900">
                      Subject: IIT Bombay | Founding Full-Stack Engineer interested in Composio
                    </p>
                    <p>
                      Hi Karan — I&apos;m Aarav (IIT Bombay CS).{" "}
                      <mark className="rounded bg-sky-100 px-1 text-slate-900 font-medium">
                        I noticed we share the IIT Bombay connection and have been
                        following how you scaled Composio&apos;s AI agent tooling.
                      </mark>{" "}
                      Previously interned at Razorpay shipping TypeScript &amp; Next.js
                      workflows. Open to a 15-min chat this week?
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Zero-hallucination audit · 4 verified claims</span>
                    <span className="font-semibold text-emerald-700">
                      Safe Test Send Enabled
                    </span>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Interactive workspace persisted in SQLite
                </span>
                <button
                  type="button"
                  onClick={handleLaunchDemo}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
                >
                  Open this view in live app
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Stack Architecture Strip */}
        <section
          id="stack"
          className="border-t border-slate-200/80 bg-white px-4 py-16 sm:px-6"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Engineered as a complete full-stack system — at $0 API cost
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Every stage runs locally in Next.js App Router with relational SQLite
                persistence, cryptographic sessions, and live DNS telemetry.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: <Database className="h-5 w-5 text-blue-700" aria-hidden="true" />,
                  title: "Relational SQLite Persistence",
                  desc: "Backed by Node's built-in node:sqlite (with automatic JSON fallback) storing users, profiles, bookmarks, custom startups, outreach CRM records, and activity logs.",
                },
                {
                  icon: <Lock className="h-5 w-5 text-blue-700" aria-hidden="true" />,
                  title: "PBKDF2 Auth & Signed Sessions",
                  desc: "Full Sign Up & Sign In with per-user salted PBKDF2 password hashing and HTTP-only HMAC-SHA256 cookies, plus 1-click Demo Workspace access.",
                },
                {
                  icon: <FileText className="h-5 w-5 text-blue-700" aria-hidden="true" />,
                  title: "Local PDF & NLP Extraction",
                  desc: "Parses real PDF resumes via unpdf without third-party AI APIs, extracting Indian universities, tech stacks, past companies, and outside interests.",
                },
                {
                  icon: <Users className="h-5 w-5 text-blue-700" aria-hidden="true" />,
                  title: "Batch Generation & CRM Kanban",
                  desc: "Select multiple ranked founders to batch-generate personalized drafts and manage follow-up sequences across Table & Kanban pipeline views.",
                },
                {
                  icon: <ShieldCheck className="h-5 w-5 text-blue-700" aria-hidden="true" />,
                  title: "Live DNS MX / SPF / DMARC Lab",
                  desc: "Queries real DNS mail servers across all 35 Indian startup domains and generates ranked email patterns with a cost-per-1,000 calculator.",
                },
                {
                  icon: <Mail className="h-5 w-5 text-blue-700" aria-hidden="true" />,
                  title: "Safe Test Send & Local Ollama",
                  desc: "Hard 403 guard blocks emailing real founders; test sends route to your inbox via Ethereal SMTP sandbox or session-only SMTP, with optional Ollama LLM.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-2.5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 border border-blue-100">
                    {card.icon}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section id="database" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 text-center">
          <div className="card-surface p-8 sm:p-10 space-y-4 bg-gradient-to-b from-white to-blue-50/40">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              35 Curated Indian Startups · 37 Founders · 100% Live MX Verified
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Ready to explore the full-stack workspace?
            </h2>
            <p className="mx-auto max-w-xl text-sm text-slate-600">
              Jump into the pre-loaded IIT Bombay candidate workspace or register your
              own account and upload a real PDF resume.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleLaunchDemo}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                Open Workspace Now
              </button>
              <Link
                href="/login"
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Sign in / Register
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        Waypoint · Full-Stack Cold Outreach for Indian Startups · Built for the Proofr Founding Full-Stack Tech. Internship Assignment
      </footer>
    </div>
  );
}
