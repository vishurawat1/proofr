"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Bookmark,
  Loader2,
  Mail,
  Search,
  Sparkles,
} from "lucide-react";
import type {
  IndianHub,
  OutreachRecord,
  RankedFounderMatch,
  StartupSector,
  StartupStage,
} from "@/types/waypoint";

interface PeopleViewProps {
  matches: RankedFounderMatch[];
  outreachMap: Record<string, OutreachRecord>;
  bookmarks: string[];
  selectedFounderId: string | null;
  isBatchGenerating: boolean;
  onSelectFounder: (founderId: string) => void;
  onToggleBookmark: (founderId: string, founderName: string) => void;
  onBatchGenerate: (founderIds: string[]) => Promise<void>;
}

type SortColumn = "rank" | "name" | "company" | "score";
type QuickPreset =
  | "all"
  | "campus"
  | "company"
  | "ai"
  | "devtools"
  | "fintech"
  | "bengaluru"
  | "shortlisted";

export function PeopleView({
  matches,
  outreachMap,
  bookmarks,
  selectedFounderId,
  isBatchGenerating,
  onSelectFounder,
  onToggleBookmark,
  onBatchGenerate,
}: PeopleViewProps) {
  const [query, setQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState<StartupSector | "All">("All");
  const [stageFilter, setStageFilter] = useState<StartupStage | "All">("All");
  const [hubFilter, setHubFilter] = useState<IndianHub | "All">("All");
  const [quickPreset, setQuickPreset] = useState<QuickPreset>("all");
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [sortCol, setSortCol] = useState<SortColumn>("rank");
  const [sortDir, setSortDir] = useState<"ascending" | "descending">("ascending");
  const [statusMessage, setStatusMessage] = useState("");

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = matches.filter((m) => {
      if (quickPreset === "shortlisted" && !bookmarkSet.has(m.founder.id))
        return false;
      if (
        quickPreset === "campus" &&
        !m.hooks.some((h) => h.dimension === "Education")
      )
        return false;
      if (
        quickPreset === "company" &&
        !m.hooks.some((h) => h.dimension === "Past Company")
      )
        return false;
      if (quickPreset === "ai" && m.startup.sector !== "AI & Agents")
        return false;
      if (quickPreset === "devtools" && m.startup.sector !== "DevTools & Infra")
        return false;
      if (quickPreset === "fintech" && m.startup.sector !== "Fintech")
        return false;
      if (quickPreset === "bengaluru" && m.startup.hq !== "Bengaluru")
        return false;

      if (sectorFilter !== "All" && m.startup.sector !== sectorFilter) return false;
      if (stageFilter !== "All" && m.startup.stage !== stageFilter) return false;
      if (hubFilter !== "All" && m.startup.hq !== hubFilter) return false;
      if (!q) return true;
      const haystack = `${m.founder.name} ${m.founder.role} ${m.startup.name} ${m.startup.sector} ${m.startup.hq} ${m.topConnection} ${m.relevanceSummary} ${m.startup.techStack.join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });

    const collator = new Intl.Collator(undefined, {
      numeric: true,
      sensitivity: "base",
    });
    const factor = sortDir === "ascending" ? 1 : -1;

    return [...list].sort((a, b) => {
      if (sortCol === "rank") return factor * (a.rank - b.rank);
      if (sortCol === "score") return factor * (a.score - b.score);
      if (sortCol === "name")
        return factor * collator.compare(a.founder.name, b.founder.name);
      return factor * collator.compare(a.startup.name, b.startup.name);
    });
  }, [
    matches,
    query,
    sectorFilter,
    stageFilter,
    hubFilter,
    quickPreset,
    bookmarkSet,
    sortCol,
    sortDir,
  ]);

  function handleSort(col: SortColumn, label: string) {
    let nextDir: "ascending" | "descending" = "ascending";
    if (sortCol === col) {
      nextDir = sortDir === "ascending" ? "descending" : "ascending";
    } else if (col === "score") {
      nextDir = "descending";
    }
    setSortCol(col);
    setSortDir(nextDir);
    setStatusMessage(`Sorted by ${label}, ${nextDir}, ${filtered.length} rows`);
  }

  function toggleRowCheck(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function selectTopFive() {
    setCheckedIds(filtered.slice(0, 5).map((m) => m.founder.id));
  }

  const presetChips: Array<{ id: QuickPreset; label: string }> = [
    { id: "all", label: `All (${matches.length})` },
    { id: "campus", label: "Campus Alumni Match" },
    { id: "company", label: "Ex-Company Overlap" },
    { id: "ai", label: "AI & Agents" },
    { id: "devtools", label: "DevTools" },
    { id: "fintech", label: "Fintech" },
    { id: "bengaluru", label: "Bengaluru" },
    { id: "shortlisted", label: `Shortlisted (${bookmarks.length})` },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200/80 mb-2">
            Step 2 of 4 · Multi-Signal Founder Ranking
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            People
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            <strong>{filtered.length}</strong> of {matches.length} Indian startup
            founders ranked by campus, past companies, stack, and shared interests.
          </p>
        </div>

        {/* Batch Action Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={selectTopFive}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Select Top 5
          </button>
          <button
            type="button"
            disabled={checkedIds.length === 0 || isBatchGenerating}
            onClick={async () => {
              await onBatchGenerate(checkedIds);
              setCheckedIds([]);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-45"
          >
            {isBatchGenerating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isBatchGenerating
              ? "Generating Drafts..."
              : `Batch Generate Emails (${checkedIds.length})`}
          </button>
        </div>
      </div>

      {/* Mapped-style Generating Banner */}
      {isBatchGenerating && (
        <div className="card-surface p-4 border-blue-200 bg-blue-50/70 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-950">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-blue-700" aria-hidden="true" />
              Your personalized emails are generating...
            </span>
            <span>Ground-verifying shared connections</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-blue-200/70">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-blue-700" />
          </div>
        </div>
      )}

      {/* Search & Filter Bar + Quick Preset Chips */}
      <search className="card-surface p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {presetChips.map((chip) => {
            const active = quickPreset === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setQuickPreset(chip.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label htmlFor="people-search" className="visually-hidden">
              Search founders, startups, skills, or connections
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="people-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search founder, startup, IIT, Next.js..."
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-sector" className="visually-hidden">
              Filter by sector
            </label>
            <select
              id="filter-sector"
              value={sectorFilter}
              onChange={(e) =>
                setSectorFilter(e.target.value as StartupSector | "All")
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="All">All Sectors</option>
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
            <label htmlFor="filter-stage" className="visually-hidden">
              Filter by stage
            </label>
            <select
              id="filter-stage"
              value={stageFilter}
              onChange={(e) =>
                setStageFilter(e.target.value as StartupStage | "All")
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="All">All Stages</option>
              <option value="Seed">Seed</option>
              <option value="Series A">Series A</option>
              <option value="Series B">Series B</option>
              <option value="Growth / Unicorn">Growth / Unicorn</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-hub" className="visually-hidden">
              Filter by city hub
            </label>
            <select
              id="filter-hub"
              value={hubFilter}
              onChange={(e) => setHubFilter(e.target.value as IndianHub | "All")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="All">All Indian Hubs</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Delhi NCR">Delhi NCR</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Chennai">Chennai</option>
              <option value="Pune">Pune</option>
            </select>
          </div>
        </div>
      </search>

      <div role="status" className="visually-hidden">
        {statusMessage}
      </div>

      {/* Mapped-style Ranked Table */}
      <div className="card-surface overflow-hidden">
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="people-table-caption"
          className="overflow-x-auto"
        >
          <table className="w-full min-w-[840px] border-collapse text-left text-sm">
            <caption id="people-table-caption" className="visually-hidden">
              Ranked list of Indian startup founders matched to your background
            </caption>
            <thead className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-500">
              <tr>
                <th scope="col" className="w-10 px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all visible founders"
                    checked={
                      filtered.length > 0 &&
                      filtered.every((m) => checkedIds.includes(m.founder.id))
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        setCheckedIds(filtered.map((m) => m.founder.id));
                      } else {
                        setCheckedIds([]);
                      }
                    }}
                  />
                </th>
                <th
                  scope="col"
                  aria-sort={sortCol === "rank" ? sortDir : undefined}
                  className="w-16 p-0"
                >
                  <button
                    type="button"
                    onClick={() => handleSort("rank", "Rank")}
                    className="flex w-full items-center gap-1 px-3 py-3 text-left font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Rank
                    <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                  </button>
                </th>
                <th
                  scope="col"
                  aria-sort={sortCol === "name" ? sortDir : undefined}
                  className="p-0"
                >
                  <button
                    type="button"
                    onClick={() => handleSort("name", "Person")}
                    className="flex w-full items-center gap-1 px-3 py-3 text-left font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Person
                    <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                  </button>
                </th>
                <th scope="col" className="px-3 py-3 font-semibold text-slate-600">
                  Role
                </th>
                <th
                  scope="col"
                  aria-sort={sortCol === "company" ? sortDir : undefined}
                  className="p-0"
                >
                  <button
                    type="button"
                    onClick={() => handleSort("company", "Startup")}
                    className="flex w-full items-center gap-1 px-3 py-3 text-left font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Startup
                    <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                  </button>
                </th>
                <th scope="col" className="px-3 py-3 font-semibold text-slate-600">
                  Location
                </th>
                <th scope="col" className="px-3 py-3 font-semibold text-slate-600">
                  Connection
                </th>
                <th
                  scope="col"
                  aria-sort={sortCol === "score" ? sortDir : undefined}
                  className="p-0"
                >
                  <button
                    type="button"
                    onClick={() => handleSort("score", "Match")}
                    className="flex w-full items-center gap-1 px-3 py-3 text-left font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Match
                    <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                  </button>
                </th>
                <th scope="col" className="px-3 py-3 text-right font-semibold text-slate-600">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => {
                const isSelected = selectedFounderId === m.founder.id;
                const isBookmarked = bookmarkSet.has(m.founder.id);
                const record = outreachMap[m.founder.id];

                return (
                  <tr
                    key={m.founder.id}
                    className={`transition-colors ${
                      isSelected ? "bg-blue-50/70" : "hover:bg-slate-50/90"
                    }`}
                  >
                    <td className="px-3 py-3.5 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select ${m.founder.name}`}
                        checked={checkedIds.includes(m.founder.id)}
                        onChange={() => toggleRowCheck(m.founder.id)}
                      />
                    </td>
                    <td className="px-3 py-3.5 font-mono text-xs font-semibold text-slate-500 tabular-nums">
                      {m.rank}
                    </td>
                    <th scope="row" className="px-3 py-3.5 font-normal">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(m.founder.id, m.founder.name)}
                          aria-label={
                            isBookmarked
                              ? `Remove ${m.founder.name} from shortlist`
                              : `Shortlist ${m.founder.name}`
                          }
                          aria-pressed={isBookmarked}
                          className={`rounded-md p-1 transition-colors ${
                            isBookmarked
                              ? "text-amber-500 bg-amber-50"
                              : "text-slate-300 hover:text-slate-500"
                          }`}
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={isBookmarked ? "currentColor" : "none"}
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectFounder(m.founder.id)}
                          className="flex items-center gap-2.5 text-left group"
                        >
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                            style={{
                              backgroundColor: m.founder.avatarBg,
                              color: m.founder.avatarText,
                            }}
                          >
                            {m.founder.initials.slice(0, 2)}
                          </span>
                          <div>
                            <span className="block font-semibold text-slate-900 group-hover:text-blue-700">
                              {m.founder.name}
                            </span>
                            {record && (
                              <span className="inline-block mt-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                {record.status}
                              </span>
                            )}
                          </div>
                        </button>
                      </div>
                    </th>
                    <td className="px-3 py-3.5 text-slate-600 text-xs">
                      {m.founder.role}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-medium text-slate-900">
                        {m.startup.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {m.startup.sector} · {m.startup.stage}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-xs text-slate-600">
                      {m.startup.hq}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-emerald-500"
                        />
                        <span>{m.topConnection}</span>
                        {m.extraConnectionCount > 0 && (
                          <span className="text-slate-400 font-semibold">
                            +{m.extraConnectionCount}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700 tabular-nums">
                        {m.score}%
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectFounder(m.founder.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        Review
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    No founders match your current filters. Clear search or switch
                    quick-filter chips above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
