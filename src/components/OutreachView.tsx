"use client";

import { useState } from "react";
import {
  Download,
  ExternalLink,
  Kanban,
  Mail,
  MessageSquare,
  Table2,
} from "lucide-react";
import type { OutreachRecord, OutreachStatus } from "@/types/waypoint";

interface OutreachViewProps {
  records: OutreachRecord[];
  onUpdateRecord: (
    founderId: string,
    patch: { status?: OutreachStatus; notes?: string }
  ) => void;
  onOpenFounder: (founderId: string) => void;
}

const STATUS_OPTIONS: OutreachStatus[] = [
  "Drafted",
  "Reviewed",
  "Test Sent",
  "Replied",
  "Coffee Chat",
  "Archived",
];

const KANBAN_COLUMNS: OutreachStatus[] = [
  "Drafted",
  "Reviewed",
  "Test Sent",
  "Replied",
  "Coffee Chat",
];

function badgeStyle(status: OutreachStatus): string {
  switch (status) {
    case "Coffee Chat":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "Replied":
      return "bg-blue-50 text-blue-800 border-blue-200";
    case "Test Sent":
      return "bg-violet-50 text-violet-800 border-violet-200";
    case "Reviewed":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "Archived":
      return "bg-slate-100 text-slate-600 border-slate-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

export function OutreachView({
  records,
  onUpdateRecord,
  onOpenFounder,
}: OutreachViewProps) {
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");

  const testSentCount = records.filter((r) => r.status === "Test Sent").length;
  const repliedCount = records.filter((r) => r.status === "Replied").length;
  const bookedCount = records.filter((r) => r.status === "Coffee Chat").length;

  function handleExportCsv() {
    const header = [
      "Founder",
      "Role",
      "Startup",
      "Sector",
      "Target Email",
      "Top Connection",
      "Status",
      "Subject",
      "Notes",
      "Updated At",
    ];
    const escape = (v: string) => `"${(v || "").replace(/"/g, '""')}"`;
    const rows = records.map((r) =>
      [
        r.founderName,
        r.founderRole,
        r.startupName,
        r.startupSector,
        r.targetEmail,
        r.topConnection,
        r.status,
        r.subject,
        r.notes,
        r.updatedAt,
      ]
        .map(escape)
        .join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "waypoint-outreach-pipeline.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200/80 mb-2">
            Step 4 of 4 · Outreach CRM &amp; Pipeline
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Track outreach
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor every founder you drafted or test-sent to, log replies, and
            manage your pipeline across table or Kanban views.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === "table"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              aria-pressed={viewMode === "kanban"}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === "kanban"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Kanban className="h-3.5 w-3.5" aria-hidden="true" />
              Kanban
            </button>
          </div>

          <button
            type="button"
            disabled={records.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total in Pipeline", value: records.length },
          { label: "Test Sent", value: testSentCount },
          { label: "Replied", value: repliedCount },
          { label: "Coffee Chats Booked", value: bookedCount },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface p-4">
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {records.length === 0 ? (
        <div className="card-surface p-8 text-center space-y-2">
          <MessageSquare className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">
            No outreach logged yet
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Select founders in <strong>People</strong> to batch-generate drafts, or
            open any founder in <strong>Review</strong> and click{" "}
            <strong>Send Test Email</strong>.
          </p>
        </div>
      ) : viewMode === "kanban" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5 items-start">
          {KANBAN_COLUMNS.map((col) => {
            const colRecords = records.filter((r) => r.status === col);
            return (
              <section
                key={col}
                aria-label={`${col} column`}
                className="rounded-2xl border border-slate-200 bg-slate-100/70 p-3 space-y-3 min-h-[260px]"
              >
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    {col}
                  </h2>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 border border-slate-200">
                    {colRecords.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colRecords.map((rec) => {
                    const colIdx = KANBAN_COLUMNS.indexOf(rec.status);
                    const nextStatus =
                      colIdx >= 0 && colIdx < KANBAN_COLUMNS.length - 1
                        ? KANBAN_COLUMNS[colIdx + 1]
                        : null;
                    return (
                      <article
                        key={rec.founderId}
                        className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs space-y-2"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => onOpenFounder(rec.founderId)}
                            className="text-left text-xs font-bold text-slate-900 hover:text-blue-700"
                          >
                            {rec.founderName}
                          </button>
                          <p className="text-[11px] text-slate-500">
                            {rec.startupName} · {rec.topConnection}
                          </p>
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-2">
                          {rec.subject}
                        </p>
                        <div className="flex items-center gap-1.5">
                          <select
                            aria-label={`Move ${rec.founderName} status`}
                            value={rec.status}
                            onChange={(e) =>
                              onUpdateRecord(rec.founderId, {
                                status: e.target.value as OutreachStatus,
                              })
                            }
                            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          {nextStatus && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateRecord(rec.founderId, {
                                  status: nextStatus,
                                })
                              }
                              title={`Move to ${nextStatus}`}
                              className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-800 hover:bg-blue-100"
                            >
                              →
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                  {colRecords.length === 0 && (
                    <p className="py-6 text-center text-[11px] text-slate-400">
                      Empty
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="card-surface overflow-hidden">
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="outreach-table-caption"
            className="overflow-x-auto"
          >
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <caption id="outreach-table-caption" className="visually-hidden">
                Outreach tracker table showing contacted founders, status, and notes
              </caption>
              <thead className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Founder &amp; Startup
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Subject &amp; Hook
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Follow-up Notes
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec) => (
                  <tr key={rec.founderId} className="hover:bg-slate-50/70 align-top">
                    <th scope="row" className="px-4 py-3.5 font-normal">
                      <p className="font-semibold text-slate-900">
                        {rec.founderName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {rec.founderRole} · {rec.startupName}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                        {rec.targetEmail}
                      </p>
                    </th>
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="text-xs font-semibold text-slate-800 line-clamp-1">
                        {rec.subject}
                      </p>
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 border border-emerald-200">
                        {rec.topConnection}
                      </span>
                      {rec.previewUrl && (
                        <a
                          href={rec.previewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
                        >
                          Ethereal Preview
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <label
                        htmlFor={`status-${rec.founderId}`}
                        className="visually-hidden"
                      >
                        Status for {rec.founderName}
                      </label>
                      <select
                        id={`status-${rec.founderId}`}
                        value={rec.status}
                        onChange={(e) =>
                          onUpdateRecord(rec.founderId, {
                            status: e.target.value as OutreachStatus,
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${badgeStyle(
                          rec.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Updated{" "}
                        {new Date(rec.updatedAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <label
                        htmlFor={`notes-${rec.founderId}`}
                        className="visually-hidden"
                      >
                        Notes for {rec.founderName}
                      </label>
                      <input
                        id={`notes-${rec.founderId}`}
                        type="text"
                        value={rec.notes}
                        onChange={(e) =>
                          onUpdateRecord(rec.founderId, { notes: e.target.value })
                        }
                        placeholder="Add reply date, follow-up reminder..."
                        className="w-full min-w-[200px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenFounder(rec.founderId)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
