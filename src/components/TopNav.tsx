"use client";

import Link from "next/link";
import {
  Compass,
  Database,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { AuthUser } from "@/types/waypoint";

export type AppTab =
  | "overview"
  | "background"
  | "people"
  | "review"
  | "outreach"
  | "database";

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  peopleCount: number;
  outreachCount: number;
  startupCount: number;
  ollamaAvailable: boolean;
  user: AuthUser | null;
  dbEngine: "sqlite" | "json-fallback";
  onSignOut: () => void;
}

export function TopNav({
  activeTab,
  onSelectTab,
  peopleCount,
  outreachCount,
  startupCount,
  ollamaAvailable,
  user,
  dbEngine,
  onSignOut,
}: TopNavProps) {
  const tabs: Array<{
    id: AppTab;
    label: string;
    badge?: string | number;
    icon: React.ReactNode;
  }> = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: "background",
      label: "1. Background",
      icon: <FileText className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: "people",
      label: "2. People",
      badge: peopleCount,
      icon: <Users className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: "review",
      label: "3. Review",
      icon: <Mail className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: "outreach",
      label: "4. Outreach",
      badge: outreachCount,
      icon: <Send className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: "database",
      label: "Startup DB",
      badge: startupCount,
      icon: <Database className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-left rounded-lg px-1 py-0.5 hover:opacity-90"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900">
                  Waypoint
                </span>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 border border-blue-200/80">
                  {dbEngine === "sqlite" ? "SQLite" : "Local Store"}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                India Startups Outreach OS
              </p>
            </div>
          </Link>
        </div>

        <nav
          aria-label="Primary"
          className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1 border border-slate-200/70"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onSelectTab(tab.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "bg-slate-200/80 text-slate-700"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span
            className="hidden xl:inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800"
            title="Never emails real founders during assignment evaluation"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {ollamaAvailable ? "Safe Mode · Ollama" : "Safe Test Mode"}
          </span>

          {user && (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-slate-900 leading-tight">
                  {user.name}
                </p>
                <p className="text-[10px] text-slate-500 leading-tight">
                  {user.isDemo ? "Demo Workspace" : user.email}
                </p>
              </div>
              {user.isDemo ? (
                <Link
                  href="/login"
                  className="rounded-lg bg-white border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Sign in
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Sign out"
                  aria-label="Sign out"
                  className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-slate-900"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
