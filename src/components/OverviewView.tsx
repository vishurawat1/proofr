"use client";

import {
  Activity,
  ArrowRight,
  Bookmark,
  Database,
  Mail,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import type {
  ActivityEvent,
  AuthUser,
  OutreachRecord,
  RankedFounderMatch,
  Startup,
  UserProfile,
} from "@/types/waypoint";
import type { AppTab } from "./TopNav";

interface OverviewViewProps {
  user: AuthUser | null;
  profile: UserProfile;
  matches: RankedFounderMatch[];
  startups: Startup[];
  outreachRecords: OutreachRecord[];
  bookmarks: string[];
  activities: ActivityEvent[];
  dbEngine: "sqlite" | "json-fallback";
  onNavigateTab: (tab: AppTab) => void;
  onSelectFounder: (founderId: string) => void;
}

export function OverviewView({
  user,
  profile,
  matches,
  startups,
  outreachRecords,
  bookmarks,
  activities,
  dbEngine,
  onNavigateTab,
  onSelectFounder,
}: OverviewViewProps) {
  const contactedIds = new Set(outreachRecords.map((r) => r.founderId));
  const recommendedQueue = matches
    .filter((m) => !contactedIds.has(m.founder.id))
    .slice(0, 5);

  const testSentCount = outreachRecords.filter((r) => r.status === "Test Sent").length;
  const replyOrChatCount = outreachRecords.filter(
    (r) => r.status === "Replied" || r.status === "Coffee Chat"
  ).length;

  const sectorCounts = new Map<string, number>();
  for (const s of startups) {
    sectorCounts.set(s.sector, (sectorCounts.get(s.sector) ?? 0) + 1);
  }
  const sortedSectors = Array.from(sectorCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200/80 mb-2">
            Command Center · {dbEngine === "sqlite" ? "SQLite Persisted" : "Session Persisted"}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {profile.facts.length} verified background facts active ·{" "}
            {matches.length} Indian startup founders ranked for you.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab("background")}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Edit CV &amp; Facts
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("people")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Browse Ranked Founders
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card-surface p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Extracted Facts</span>
            <Sparkles className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {profile.facts.length}
          </p>
          <p className="text-[11px] text-slate-500">
            {profile.resumeFileName || "Resume + answers"}
          </p>
        </div>

        <div className="card-surface p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Shortlisted</span>
            <Bookmark className="h-4 w-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {bookmarks.length}
          </p>
          <p className="text-[11px] text-slate-500">Saved high-fit founders</p>
        </div>

        <div className="card-surface p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Drafts &amp; Test Sent</span>
            <Send className="h-4 w-4 text-violet-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {outreachRecords.length}{" "}
            <span className="text-xs font-medium text-slate-400">
              ({testSentCount} sent)
            </span>
          </p>
          <p className="text-[11px] text-slate-500">Safe Test Mode active</p>
        </div>

        <div className="card-surface p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Replies / Chats</span>
            <Users className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {replyOrChatCount}
          </p>
          <p className="text-[11px] text-slate-500">Across {startups.length} startups</p>
        </div>
      </div>

      {/* Main 2-column Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Top Uncontacted Queue */}
        <section
          aria-label="Recommended outreach queue"
          className="card-surface p-5 space-y-4 lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Top Founders Ready for Outreach
              </h2>
              <p className="text-xs text-slate-500">
                Highest-ranked founders not yet in your outreach tracker
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("people")}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              View all {matches.length}
            </button>
          </div>

          <ul className="divide-y divide-slate-100">
            {recommendedQueue.map((m) => (
              <li
                key={m.founder.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: m.founder.avatarBg,
                      color: m.founder.avatarText,
                    }}
                  >
                    {m.founder.initials.slice(0, 2)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {m.founder.name}{" "}
                      <span className="font-normal text-slate-500">
                        · {m.startup.name}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      #{m.rank} · {m.topConnection} · {m.score}% match
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectFounder(m.founder.id)}
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-900 hover:text-white transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Draft
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Right Column: Activity Feed + Sector Distribution */}
        <div className="space-y-6 lg:col-span-5">
          <section
            aria-label="Recent workspace activity"
            className="card-surface p-5 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Activity className="h-4 w-4 text-blue-600" aria-hidden="true" />
                Live Database Activity Log
              </h2>
              <span className="text-[11px] font-medium text-slate-400">
                {activities.length} events
              </span>
            </div>

            {activities.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                Actions like resume parsing, DNS checks, and test sends appear here.
              </p>
            ) : (
              <ul className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {activities.slice(0, 8).map((evt) => (
                  <li
                    key={evt.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {evt.title}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {new Date(evt.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600">{evt.detail}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            aria-label="Startup database sector coverage"
            className="card-surface p-5 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Database className="h-4 w-4 text-slate-700" aria-hidden="true" />
                India Startup Pool Coverage
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab("database")}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                Explore DB
              </button>
            </div>
            <div className="space-y-2">
              {sortedSectors.map(([sector, count]) => (
                <div key={sector} className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-700">
                    <span className="font-medium">{sector}</span>
                    <span className="tabular-nums text-slate-500">{count}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{
                        width: `${Math.round((count / startups.length) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
