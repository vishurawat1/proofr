"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import type {
  EmailVerificationResult,
  Founder,
  IndianHub,
  Startup,
  StartupSector,
  StartupStage,
} from "@/types/waypoint";

interface DatabaseViewProps {
  startups: Startup[];
  founders: Founder[];
  onOpenFounder: (founderId: string) => void;
  onAddCustomStartup: (payload: {
    startupName: string;
    domain: string;
    tagline: string;
    sector: StartupSector;
    stage: StartupStage;
    hq: IndianHub;
    techStack: string[];
    whyWorkHere: string;
    founderName: string;
    founderRole: string;
    founderSchool: string;
    founderPastCompany: string;
    founderEmail?: string;
  }) => Promise<void>;
}

export function DatabaseView({
  startups,
  founders,
  onOpenFounder,
  onAddCustomStartup,
}: DatabaseViewProps) {
  const [testEmail, setTestEmail] = useState("karan@composio.dev");
  const [testName, setTestName] = useState("Karan Vaidya");
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] =
    useState<EmailVerificationResult | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const [founderScale, setFounderScale] = useState(1000);
  const [dbQuery, setDbQuery] = useState("");
  const [dbSector, setDbSector] = useState<StartupSector | "All">("All");
  const [batchDnsResults, setBatchDnsResults] = useState<EmailVerificationResult[]>([]);
  const [batchChecking, setBatchChecking] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const [newStartupName, setNewStartupName] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [newTagline, setNewTagline] = useState("");
  const [newSector, setNewSector] = useState<StartupSector>("AI & Agents");
  const [newStage, setNewStage] = useState<StartupStage>("Seed");
  const [newHq, setNewHq] = useState<IndianHub>("Bengaluru");
  const [newStack, setNewStack] = useState("TypeScript, Next.js, Python");
  const [newWhy, setNewWhy] = useState("");
  const [newFounderName, setNewFounderName] = useState("");
  const [newFounderRole, setNewFounderRole] = useState("Co-founder & CEO");
  const [newFounderSchool, setNewFounderSchool] = useState("");
  const [newFounderPast, setNewFounderPast] = useState("");

  const foundersByStartup = new Map<string, Founder[]>();
  for (const f of founders) {
    const arr = foundersByStartup.get(f.startupId) ?? [];
    arr.push(f);
    foundersByStartup.set(f.startupId, arr);
  }

  const filteredStartups = startups.filter((s) => {
    if (dbSector !== "All" && s.sector !== dbSector) return false;
    const q = dbQuery.trim().toLowerCase();
    if (!q) return true;
    const fNames = (foundersByStartup.get(s.id) ?? []).map((f) => f.name).join(" ");
    return `${s.name} ${s.domain} ${s.tagline} ${s.hq} ${s.sector} ${s.techStack.join(" ")} ${fNames}`
      .toLowerCase()
      .includes(q);
  });

  async function handleBatchDnsCheck() {
    setBatchChecking(true);
    try {
      const sampleFounders = founders.slice(0, 5);
      const results = await Promise.all(
        sampleFounders.map(async (f) => {
          const r = await fetch("/api/verify-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: f.email, founderName: f.name }),
          });
          return (await r.json()) as EmailVerificationResult;
        })
      );
      setBatchDnsResults(results);
    } finally {
      setBatchChecking(false);
    }
  }

  async function handleRunVerify(e: React.FormEvent) {
    e.preventDefault();
    setVerifying(true);
    setVerifyError(null);
    try {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: testEmail, founderName: testName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVerifyError(data.error || "Verification failed");
      } else {
        setVerifyResult(data as EmailVerificationResult);
      }
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : "Network error");
    } finally {
      setVerifying(false);
    }
  }

  async function handleSubmitNewStartup(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    setAddError(null);
    try {
      await onAddCustomStartup({
        startupName: newStartupName,
        domain: newDomain,
        tagline: newTagline,
        sector: newSector,
        stage: newStage,
        hq: newHq,
        techStack: newStack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        whyWorkHere: newWhy,
        founderName: newFounderName,
        founderRole: newFounderRole,
        founderSchool: newFounderSchool,
        founderPastCompany: newFounderPast,
      });
      setShowAddForm(false);
      setNewStartupName("");
      setNewDomain("");
      setNewTagline("");
      setNewWhy("");
      setNewFounderName("");
      setNewFounderSchool("");
      setNewFounderPast("");
    } catch (err) {
      setAddError(err instanceof Error ? err.message : "Failed to add startup");
    } finally {
      setAdding(false);
    }
  }

  const frugalLow = ((founderScale / 1000) * 0).toFixed(2);
  const frugalHigh = ((founderScale / 1000) * 1.5).toFixed(2);
  const saasLow = ((founderScale / 1000) * 35).toFixed(0);
  const saasHigh = ((founderScale / 1000) * 95).toFixed(0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200/80 mb-2">
            Curated India Startup Pool &amp; Email Verification Lab
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Indian Startup Database ({startups.length} startups · {founders.length}{" "}
            founders)
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-3xl">
            Hand-curated pool of high-velocity Indian startups plus live DNS MX/SPF
            verification. Add your own target startup anytime — it immediately
            verifies DNS MX and enters your ranking pool.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800"
        >
          {showAddForm ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              Close Form
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Custom Indian Startup
            </>
          )}
        </button>
      </div>

      {/* Add Custom Startup Panel */}
      {showAddForm && (
        <form
          onSubmit={handleSubmitNewStartup}
          className="card-surface p-5 sm:p-6 space-y-4 border-blue-200"
        >
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              Add Custom Indian Startup &amp; Founder (Persisted to SQLite + Live DNS Check)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="cs-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Startup name *
              </label>
              <input
                id="cs-name"
                required
                value={newStartupName}
                onChange={(e) => setNewStartupName(e.target.value)}
                placeholder="e.g., Proofr"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="cs-domain" className="block text-xs font-semibold text-slate-700 mb-1">
                Domain *
              </label>
              <input
                id="cs-domain"
                required
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="e.g., proofr.in"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label htmlFor="cs-tagline" className="block text-xs font-semibold text-slate-700 mb-1">
                One-line pitch
              </label>
              <input
                id="cs-tagline"
                value={newTagline}
                onChange={(e) => setNewTagline(e.target.value)}
                placeholder="Consumer AI careers & hiring community"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label htmlFor="cs-sector" className="block text-xs font-semibold text-slate-700 mb-1">
                Sector
              </label>
              <select
                id="cs-sector"
                value={newSector}
                onChange={(e) => setNewSector(e.target.value as StartupSector)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="AI & Agents">AI &amp; Agents</option>
                <option value="DevTools & Infra">DevTools &amp; Infra</option>
                <option value="Fintech">Fintech</option>
                <option value="B2B SaaS">B2B SaaS</option>
                <option value="Consumer & D2C">Consumer &amp; D2C</option>
                <option value="DeepTech & EV">DeepTech &amp; EV</option>
                <option value="Health & Bio">Health &amp; Bio</option>
              </select>
            </div>

            <div>
              <label htmlFor="cs-stage" className="block text-xs font-semibold text-slate-700 mb-1">
                Stage
              </label>
              <select
                id="cs-stage"
                value={newStage}
                onChange={(e) => setNewStage(e.target.value as StartupStage)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="Seed">Seed</option>
                <option value="Series A">Series A</option>
                <option value="Series B">Series B</option>
                <option value="Growth / Unicorn">Growth / Unicorn</option>
              </select>
            </div>

            <div>
              <label htmlFor="cs-hq" className="block text-xs font-semibold text-slate-700 mb-1">
                City Hub
              </label>
              <select
                id="cs-hq"
                value={newHq}
                onChange={(e) => setNewHq(e.target.value as IndianHub)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="Bengaluru">Bengaluru</option>
                <option value="Delhi NCR">Delhi NCR</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Chennai">Chennai</option>
                <option value="Pune">Pune</option>
              </select>
            </div>

            <div>
              <label htmlFor="cs-fname" className="block text-xs font-semibold text-slate-700 mb-1">
                Founder name *
              </label>
              <input
                id="cs-fname"
                required
                value={newFounderName}
                onChange={(e) => setNewFounderName(e.target.value)}
                placeholder="e.g., Rohan Verma"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label htmlFor="cs-frole" className="block text-xs font-semibold text-slate-700 mb-1">
                Founder role
              </label>
              <input
                id="cs-frole"
                value={newFounderRole}
                onChange={(e) => setNewFounderRole(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label htmlFor="cs-fschool" className="block text-xs font-semibold text-slate-700 mb-1">
                Founder college / past company
              </label>
              <input
                id="cs-fschool"
                value={newFounderSchool}
                onChange={(e) => setNewFounderSchool(e.target.value)}
                placeholder="e.g., IIT Bombay"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="cs-stack" className="block text-xs font-semibold text-slate-700 mb-1">
                Tech stack (comma-separated)
              </label>
              <input
                id="cs-stack"
                value={newStack}
                onChange={(e) => setNewStack(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="cs-why" className="block text-xs font-semibold text-slate-700 mb-1">
                Why work here?
              </label>
              <input
                id="cs-why"
                value={newWhy}
                onChange={(e) => setNewWhy(e.target.value)}
                placeholder="Zero-to-one founding engineer leverage"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {addError && (
            <p className="text-xs font-medium text-rose-600" role="alert">
              {addError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={adding}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {adding ? "Checking DNS & Saving..." : "Verify DNS & Add to Pool"}
            </button>
          </div>
        </form>
      )}

      {/* Live Email Discovery & Verification Lab + Interactive Cost Calculator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-label="Live email finder and DNS verifier"
          className="card-surface p-5 space-y-4 lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Live Founder Email Finder &amp; DNS MX Verifier
              </h2>
              <p className="text-xs text-slate-500">
                Test syntax, role-account filter, live DNS MX/SPF/DMARC, and corporate
                pattern permutations at $0 API cost.
              </p>
            </div>
            <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          </div>

          <form onSubmit={handleRunVerify} className="grid grid-cols-1 gap-3 sm:grid-cols-5">
            <div className="sm:col-span-2">
              <label
                htmlFor="lab-name"
                className="block text-[11px] font-semibold text-slate-700 mb-1"
              >
                Founder name
              </label>
              <input
                id="lab-name"
                type="text"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="lab-email"
                className="block text-[11px] font-semibold text-slate-700 mb-1"
              >
                Candidate email
              </label>
              <input
                id="lab-email"
                type="email"
                required
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={verifying}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                {verifying ? "Checking..." : "Verify"}
              </button>
            </div>
          </form>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-slate-500">
              Or test live DNS MX/SPF across 5 Indian startups concurrently:
            </span>
            <button
              type="button"
              onClick={handleBatchDnsCheck}
              disabled={batchChecking}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              {batchChecking ? "Querying 5 Domains..." : "Run Batch DNS Check (5)"}
            </button>
          </div>

          {batchDnsResults.length > 0 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 space-y-1.5 text-[11px]">
              <p className="font-bold text-emerald-900">
                Live Batch DNS Telemetry ({batchDnsResults.length} domains queried):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {batchDnsResults.map((r) => (
                  <div
                    key={r.email}
                    className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 border border-emerald-200/80"
                  >
                    <span className="font-mono font-semibold text-slate-900 truncate">
                      {r.domain}
                    </span>
                    <span className="text-emerald-800 font-semibold shrink-0 ml-2">
                      {r.mxProvider} · {r.hasSpf ? "SPF ✓" : "No SPF"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {verifyError && (
            <p className="text-xs font-medium text-rose-600" role="alert">
              {verifyError}
            </p>
          )}

          {verifyResult && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  {verifyResult.verdict}
                </span>
                <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 font-semibold text-slate-700">
                  {verifyResult.mxProvider}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="rounded-lg bg-white p-2 border border-slate-200">
                  <span className="text-slate-400 block">Syntax</span>
                  <span className="font-semibold text-slate-800">
                    {verifyResult.syntaxValid ? "RFC-5322 Valid" : "Invalid"}
                  </span>
                </div>
                <div className="rounded-lg bg-white p-2 border border-slate-200">
                  <span className="text-slate-400 block">MX Records</span>
                  <span className="font-semibold text-slate-800">
                    {verifyResult.mxRecords.length} active
                  </span>
                </div>
                <div className="rounded-lg bg-white p-2 border border-slate-200">
                  <span className="text-slate-400 block">SPF / DMARC</span>
                  <span className="font-semibold text-slate-800">
                    {verifyResult.hasSpf ? "SPF" : "No SPF"} ·{" "}
                    {verifyResult.hasDmarc ? "DMARC" : "No DMARC"}
                  </span>
                </div>
                <div className="rounded-lg bg-white p-2 border border-slate-200">
                  <span className="text-slate-400 block">Role Check</span>
                  <span className="font-semibold text-slate-800">
                    {verifyResult.isRoleAccount ? "Role alias" : "Personal"}
                  </span>
                </div>
              </div>

              <div>
                <p className="font-semibold text-slate-700 mb-1">
                  Ranked Email Pattern Permutations:
                </p>
                <div className="flex flex-wrap gap-2">
                  {verifyResult.candidates.map((c) => (
                    <span
                      key={c.address}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px]"
                    >
                      <span className="text-slate-900">{c.address}</span>
                      <span className="text-slate-400">({c.likelihood})</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Interactive Cost Calculator */}
        <aside className="card-surface p-5 space-y-3.5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Interactive Cost Calculator
            </h2>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 tabular-nums">
              {founderScale.toLocaleString()} founders
            </span>
          </div>

          <div>
            <label
              htmlFor="founder-scale-slider"
              className="block text-xs text-slate-600 mb-1"
            >
              Simulate founder outreach volume:
            </label>
            <input
              id="founder-scale-slider"
              type="range"
              min={500}
              max={25000}
              step={500}
              value={founderScale}
              onChange={(e) => setFounderScale(Number(e.target.value))}
              className="w-full accent-blue-700"
            />
          </div>

          <div className="space-y-2.5 text-xs text-slate-700">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <div className="flex items-center justify-between font-bold text-emerald-950">
                <span>Waypoint Frugal Pipeline</span>
                <span className="tabular-nums">
                  ${frugalLow} – ${frugalHigh}
                </span>
              </div>
              <p className="mt-1 text-emerald-900 leading-relaxed">
                Public GitHub/team pages + pattern permutations + Node DNS MX/SPF +
                selective MillionVerifier (~$0–$1.50 / 1k).
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>Commercial Waterfall (Apollo + ZeroBounce)</span>
                <span className="tabular-nums">
                  ${saasLow} – ${saasHigh}
                </span>
              </div>
              <p className="mt-1 text-slate-600 leading-relaxed">
                Typical SaaS enrichment + verification credits at $35–$95 per 1k
                founders.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Startup Directory Filter Bar */}
      <search className="card-surface p-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="db-search" className="visually-hidden">
            Search Indian startups
          </label>
          <input
            id="db-search"
            type="search"
            value={dbQuery}
            onChange={(e) => setDbQuery(e.target.value)}
            placeholder="Filter startups by name, founder, city, or tech stack..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="db-sector" className="visually-hidden">
            Filter startups by sector
          </label>
          <select
            id="db-sector"
            value={dbSector}
            onChange={(e) => setDbSector(e.target.value as StartupSector | "All")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
          >
            <option value="All">All Sectors ({startups.length})</option>
            <option value="AI & Agents">AI &amp; Agents</option>
            <option value="DevTools & Infra">DevTools &amp; Infra</option>
            <option value="Fintech">Fintech</option>
            <option value="B2B SaaS">B2B SaaS</option>
            <option value="Consumer & D2C">Consumer &amp; D2C</option>
            <option value="DeepTech & EV">DeepTech &amp; EV</option>
            <option value="Health & Bio">Health &amp; Bio</option>
          </select>
        </div>
      </search>

      {/* Startup Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredStartups.map((s) => {
          const sFounders = foundersByStartup.get(s.id) ?? [];
          return (
            <article
              key={s.id}
              className="card-surface p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{s.name}</h3>
                    <p className="text-xs text-slate-500">
                      {s.sector} · {s.stage} · {s.hq}
                    </p>
                  </div>
                  <a
                    href={s.website}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Visit ${s.name} website`}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-blue-700 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{s.tagline}</p>

                <p className="rounded-lg bg-blue-50/70 border border-blue-100 px-2.5 py-2 text-[11px] text-blue-950 leading-relaxed">
                  <strong>Why work here:</strong> {s.whyWorkHere}
                </p>

                <div className="flex flex-wrap gap-1">
                  {s.techStack.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-2.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>MX: {s.mxProvider}</span>
                  <span>{s.hasSpf ? "SPF Valid" : "No SPF"}</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {sFounders.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setTestName(f.name);
                        setTestEmail(f.email);
                        onOpenFounder(f.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-colors"
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
