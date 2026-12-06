"use client";

import { useState } from "react";
import {
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Eye,
  GraduationCap,
  MapPin,
  Paperclip,
  Pencil,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  EmailAngle,
  EmailVerificationResult,
  GeneratedEmail,
  OutreachRecord,
  RankedFounderMatch,
  UserProfile,
} from "@/types/waypoint";

interface ReviewAndProfileViewProps {
  profile: UserProfile;
  matches: RankedFounderMatch[];
  currentMatch: RankedFounderMatch;
  draft: GeneratedEmail | null;
  isGenerating: boolean;
  ollamaAvailable: boolean;
  preferOllama: boolean;
  onToggleOllama: (val: boolean) => void;
  onSelectFounderId: (founderId: string) => void;
  onChangeAngle: (angle: EmailAngle) => void;
  onUpdateDraftText: (subject: string, body: string) => void;
  onRegenerate: () => void;
  onSaveOutreachDraft: (status?: OutreachRecord["status"]) => void;
  onSaveAndNext?: () => void;
  onOpenTestSend: () => void;
  existingRecord?: OutreachRecord;
}

function renderBodyWithHighlight(body: string, highlightedPhrase: string) {
  if (!highlightedPhrase || !body.includes(highlightedPhrase)) {
    return body;
  }
  const idx = body.indexOf(highlightedPhrase);
  const before = body.slice(0, idx);
  const after = body.slice(idx + highlightedPhrase.length);
  return (
    <>
      {before}
      <mark className="rounded bg-sky-100 px-1 py-0.5 text-slate-900 font-medium">
        {highlightedPhrase}
      </mark>
      {after}
    </>
  );
}

export function ReviewAndProfileView({
  profile,
  matches,
  currentMatch,
  draft,
  isGenerating,
  ollamaAvailable,
  preferOllama,
  onToggleOllama,
  onSelectFounderId,
  onChangeAngle,
  onUpdateDraftText,
  onRegenerate,
  onSaveOutreachDraft,
  onSaveAndNext,
  onOpenTestSend,
  existingRecord,
}: ReviewAndProfileViewProps) {
  const [editMode, setEditMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const [showFollowUps, setShowFollowUps] = useState(false);
  const [verification, setVerification] =
    useState<EmailVerificationResult | null>(null);
  const [verifying, setVerifying] = useState(false);

  const { founder, startup, hooks, score, rank } = currentMatch;
  const currentIdx = matches.findIndex((m) => m.founder.id === founder.id);
  const prevMatch = currentIdx > 0 ? matches[currentIdx - 1] : null;
  const nextMatch =
    currentIdx >= 0 && currentIdx < matches.length - 1
      ? matches[currentIdx + 1]
      : null;

  const subject = draft?.subject ?? "";
  const body = draft?.body ?? "";
  const angle = draft?.angle ?? "shared_connection";
  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;
  const readTimeSec = Math.max(10, Math.round((wordCount / 220) * 60));

  async function handleRunLiveVerify() {
    setVerifying(true);
    try {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: founder.email,
          founderName: founder.name,
        }),
      });
      const data = (await res.json()) as EmailVerificationResult;
      setVerification(data);
    } catch {
      // ignore
    } finally {
      setVerifying(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-5">
      {/* Top Bar with Recipient Stepper */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200/80 mb-1.5">
            Step 3 of 4 · Review, Profile &amp; Test Send
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Review &amp; send email
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="jump-founder" className="visually-hidden">
            Jump to ranked founder
          </label>
          <select
            id="jump-founder"
            value={founder.id}
            onChange={(e) => onSelectFounderId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-xs"
          >
            {matches.map((m) => (
              <option key={m.founder.id} value={m.founder.id}>
                #{m.rank} {m.founder.name} · {m.startup.name} ({m.score}%)
              </option>
            ))}
          </select>

          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              disabled={!prevMatch}
              onClick={() => prevMatch && onSelectFounderId(prevMatch.founder.id)}
              aria-label="Previous ranked founder"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="px-2 text-xs font-semibold text-slate-700 tabular-nums">
              {rank} / {matches.length}
            </span>
            <button
              type="button"
              disabled={!nextMatch}
              onClick={() => nextMatch && onSelectFounderId(nextMatch.founder.id)}
              aria-label="Next ranked founder"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Mapped-style Split Pane */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* LEFT PANE: Email Review & Composer */}
        <section
          aria-label="Email composer"
          className="card-surface overflow-hidden lg:col-span-7"
        >
          {/* Recipient Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                style={{
                  backgroundColor: founder.avatarBg,
                  color: founder.avatarText,
                }}
              >
                {founder.initials.slice(0, 2)}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">
                    {founder.name}
                  </h2>
                  {existingRecord && (
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
                      {existingRecord.status}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  {founder.role} at <strong>{startup.name}</strong> ·{" "}
                  <span className="font-mono text-slate-500">{founder.email}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {ollamaAvailable && (
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferOllama}
                    onChange={(e) => onToggleOllama(e.target.checked)}
                  />
                  Ollama LLM
                </label>
              )}
              <button
                type="button"
                onClick={onRegenerate}
                disabled={isGenerating}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isGenerating ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                Regenerate
              </button>
            </div>
          </div>

          {/* Angle Presets */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-2.5 bg-white">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400 mr-1">
                Angle:
              </span>
              {(
                [
                  { id: "shared_connection", label: "Shared Connection" },
                  { id: "product_builder", label: "Product Note" },
                  { id: "founding_engineer", label: "Founding Role" },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChangeAngle(preset.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    angle === preset.id
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {editMode ? (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Highlight Preview
                </>
              ) : (
                <>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit Text
                </>
              )}
            </button>
          </div>

          {/* Subject Line */}
          <div className="border-b border-slate-100 px-5 py-3 flex items-center gap-3">
            <label
              htmlFor="email-subject"
              className="text-xs font-semibold text-slate-400 shrink-0"
            >
              Subject
            </label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => onUpdateDraftText(e.target.value, body)}
              className="w-full text-sm font-semibold text-slate-900 bg-transparent border-0 p-0 focus:outline-none"
            />
          </div>

          {/* Email Body (Highlight Preview OR Editable Textarea) */}
          <div className="p-5 space-y-4">
            {editMode ? (
              <div>
                <label htmlFor="email-body-editor" className="visually-hidden">
                  Email body
                </label>
                <textarea
                  id="email-body-editor"
                  rows={11}
                  value={body}
                  onChange={(e) => onUpdateDraftText(subject, e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900"
                />
              </div>
            ) : (
              <div
                onClick={() => setEditMode(true)}
                title="Click to edit email body"
                className="min-h-[230px] cursor-text rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-800 hover:border-slate-300"
              >
                {draft
                  ? renderBodyWithHighlight(body, draft.highlightedPhrase)
                  : "Generating grounded draft..."}
              </div>
            )}

            {/* Metadata + Readability + Grounding Audit Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="tabular-nums">
                  {wordCount} words · ~{readTimeSec}s read
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                    wordCount <= 135
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-800 border-amber-200"
                  }`}
                >
                  {wordCount <= 135 ? "Optimal Length" : "Consider Trimming"}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                  {draft?.modelName ?? "Waypoint Grounded Composer"}
                </span>
              </div>

              <button
                type="button"
                aria-expanded={showAudit}
                onClick={() => setShowAudit((v) => !v)}
                className="font-semibold text-blue-700 hover:underline"
              >
                {showAudit ? "Hide Fact Audit" : "Inspect Fact Grounding"}
              </button>
              {draft?.proofOfWorkNote && !body.includes("Idea I'd love to ship") && (
                <button
                  type="button"
                  onClick={() => {
                    const updated = body.replace(
                      /\n\nBest,/,
                      `\n\n${draft.proofOfWorkNote}\n\nBest,`
                    );
                    onUpdateDraftText(subject, updated);
                  }}
                  className="font-semibold text-emerald-700 hover:underline"
                >
                  + Insert 60-sec Teardown Note
                </button>
              )}
              {draft?.followUps && draft.followUps.length > 0 && (
                <button
                  type="button"
                  aria-expanded={showFollowUps}
                  onClick={() => setShowFollowUps((v) => !v)}
                  className="font-semibold text-slate-700 hover:underline"
                >
                  {showFollowUps ? "Hide Follow-ups" : "Follow-up Sequence (2)"}
                </button>
              )}
            </div>

            {showAudit && draft && (
              <div className="rounded-xl border border-blue-200/80 bg-blue-50/60 p-3.5 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-900">
                  Fact Grounding Audit (Zero Hallucinations)
                </p>
                <ul className="space-y-1.5 text-xs text-blue-950">
                  {draft.groundingAudit.map((g, idx) => (
                    <li key={idx} className="flex flex-col sm:flex-row sm:gap-2">
                      <span className="font-semibold">{g.claim}:</span>
                      <span className="text-blue-800">{g.evidence}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {showFollowUps && draft?.followUps && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Automated Follow-Up Sequence (If No Reply)
                </p>
                {draft.followUps.map((step) => (
                  <div
                    key={step.dayOffset}
                    className="rounded-lg border border-slate-200 bg-white p-3 text-xs space-y-1"
                  >
                    <p className="font-bold text-slate-900">{step.label}</p>
                    <p className="text-slate-500 font-medium">{step.subject}</p>
                    <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {step.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700">
                <Paperclip className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {profile.resumeFileName || "Resume.pdf"}
              </span>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSaveOutreachDraft("Reviewed")}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Save to Tracker
              </button>

              {nextMatch && onSaveAndNext && (
                <button
                  type="button"
                  onClick={onSaveAndNext}
                  className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                >
                  Save &amp; Next #{nextMatch.rank} →
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenTestSend}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Send Test Email to Myself
            </button>
          </div>
        </section>

        {/* RIGHT PANE: Mapped-style Profile & Startup View */}
        <aside
          aria-label="Founder and startup profile"
          className="card-surface p-5 space-y-5 lg:col-span-5"
        >
          {/* Founder Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                style={{
                  backgroundColor: founder.avatarBg,
                  color: founder.avatarText,
                }}
              >
                {founder.initials.slice(0, 2)}
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-bold text-slate-900">
                    {founder.name}
                  </h2>
                  {hooks.some((h) => h.dimension === "Education") && (
                    <span
                      title="Shared campus / alumni network"
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 text-blue-700"
                    >
                      <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-slate-700">
                  {founder.role} at {startup.name}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {founder.location}
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 tabular-nums">
              {score}% Match
            </span>
          </div>

          {/* Shared Connections Breakdown */}
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Why {founder.name.split(" ")[0]} is ranked #{rank}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {hooks.map((h, i) => (
                <span
                  key={i}
                  title={h.detail}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-xs font-medium text-emerald-900"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                  />
                  {h.label}
                </span>
              ))}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {currentMatch.relevanceSummary}
            </p>
            {hooks.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {hooks.slice(0, 4).map((h, i) => (
                  <div key={i} className="space-y-0.5 text-[11px]">
                    <div className="flex justify-between text-slate-600">
                      <span>{h.dimension}</span>
                      <span className="font-semibold text-slate-900">+{h.weight} pts</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${Math.min(100, h.weight * 3.3)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Startup Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900">
                  {startup.name}
                </span>
                <span className="rounded-md bg-white border border-slate-200 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {startup.stage}
                </span>
              </div>
              <a
                href={startup.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
              >
                Site
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {startup.description}
            </p>
            <p className="text-[11px] text-slate-500">
              <strong>Backed by:</strong> {startup.backing} · <strong>Team:</strong>{" "}
              {startup.teamSize}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {startup.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Experience Timeline */}
          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
              Experience
            </h3>
            <ul className="space-y-2.5">
              {founder.experience.map((exp, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-slate-200/80 bg-white p-3 text-xs"
                >
                  <p className="font-semibold text-slate-900">{exp.role}</p>
                  <p className="text-slate-600">{exp.company}</p>
                  {(exp.duration || exp.location) && (
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {[exp.duration, exp.location].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {exp.summary && (
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      {exp.summary}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Education */}
          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              Education
            </h3>
            <ul className="space-y-2">
              {founder.education.map((edu, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-slate-200/80 bg-white p-3 text-xs"
                >
                  <p className="font-semibold text-slate-900">{edu.school}</p>
                  <p className="text-slate-600">{edu.degree}</p>
                  {edu.notes && (
                    <p className="mt-1 text-[11px] text-slate-500">{edu.notes}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Email Discovery & Live DNS MX Check */}
          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Email &amp; Domain Verification
              </h3>
              <button
                type="button"
                onClick={handleRunLiveVerify}
                disabled={verifying}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                {verifying ? "Querying DNS..." : "Run Live DNS Check"}
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-slate-900">
                  {founder.email}
                </span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                  {startup.mxProvider}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">{founder.emailSourceNote}</p>

              {verification && verification.domain === startup.domain && (
                <div className="mt-2 border-t border-slate-200 pt-2 space-y-1 text-[11px]">
                  <p className="font-semibold text-emerald-800">
                    Live DNS Result: {verification.verdict}
                  </p>
                  <p className="text-slate-600">
                    MX: {verification.mxRecords.map((m) => m.exchange).join(", ") || "None"}
                  </p>
                  <p className="text-slate-600">
                    SPF: {verification.hasSpf ? "Present" : "Not set"} · DMARC:{" "}
                    {verification.hasDmarc ? "Present" : "Not set"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
