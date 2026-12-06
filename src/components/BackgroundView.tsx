"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileUp,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { DEMO_PERSONAS, type DemoPersona } from "@/lib/resume-parser";
import type { ExtractedFact, UserProfile } from "@/types/waypoint";

interface BackgroundViewProps {
  profile: UserProfile;
  highlightedPhrases: string[];
  isParsing: boolean;
  onChangeProfile: (next: UserProfile) => void;
  onUploadFile: (file: File) => Promise<void>;
  onReparse: () => Promise<void>;
  onSelectPersona: (persona: DemoPersona) => void;
  onResetBlank: () => void;
  onProceedToPeople: () => void;
}

function renderHighlightedText(text: string, phrases: string[]) {
  if (!text.trim() || phrases.length === 0) return text;
  const escaped = phrases
    .filter((p) => p.trim().length > 2)
    .sort((a, b) => b.length - a.length)
    .map((p) => p.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (escaped.length === 0) return text;
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    const isHit = phrases.some(
      (p) => p.trim().toLowerCase() === part.toLowerCase()
    );
    if (isHit) {
      return (
        <mark
          key={idx}
          className="rounded bg-sky-100 px-1 py-0.5 font-medium text-sky-900"
        >
          {part}
        </mark>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FactGroup({
  title,
  facts,
}: {
  title: string;
  facts: ExtractedFact[];
}) {
  if (facts.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {title}
      </p>
      <div className="flex flex-wrap gap-2">
        {facts.map((fact) => (
          <div
            key={fact.id}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 text-xs"
          >
            <span className="text-slate-500">{fact.label}:</span>
            <span className="font-semibold text-slate-900">{fact.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BackgroundView({
  profile,
  highlightedPhrases,
  isParsing,
  onChangeProfile,
  onUploadFile,
  onReparse,
  onSelectPersona,
  onResetBlank,
  onProceedToPeople,
}: BackgroundViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const resumeFacts = profile.facts.filter((f) => f.source === "resume");
  const answerFacts = profile.facts.filter((f) => f.source === "answers");

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadError(null);
    const file = files[0];
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Please upload a resume under 5 MB.");
      return;
    }
    try {
      await onUploadFile(file);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not read that file."
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Intro & Sample Persona Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200/80 mb-2">
            Step 1 of 4 · Live Background &amp; Fact Extraction
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Add your background
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Upload your CV or test a sample candidate profile below. Waypoint updates
            extracted facts live as you type and re-ranks all Indian startup founders
            automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onResetBlank}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear All
          </button>
        </div>
      </div>

      {/* 1-Click Sample Persona Strip */}
      <div className="card-surface p-3.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between bg-slate-50/70">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <Sparkles className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
          <span>Try instant sample profiles:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {DEMO_PERSONAS.map((persona) => {
            const isActive = profile.name === persona.profile.name;
            return (
              <button
                key={persona.id}
                type="button"
                onClick={() => onSelectPersona(persona)}
                className={`rounded-xl border px-3 py-1.5 text-left transition-all ${
                  isActive
                    ? "border-blue-300 bg-blue-50 text-blue-950 shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                <span className="block text-xs font-bold">{persona.label}</span>
                <span className="block text-[10px] text-slate-500">
                  {persona.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Upload & Answers Form */}
        <form
          className="card-surface p-5 sm:p-6 space-y-6 lg:col-span-7"
          onSubmit={(e) => {
            e.preventDefault();
            onProceedToPeople();
          }}
        >
          {/* Basic Identity */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="user-name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Your full name
              </label>
              <input
                id="user-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={profile.name}
                onChange={(e) =>
                  onChangeProfile({ ...profile, name: e.target.value })
                }
                placeholder="e.g., Aarav Mehta"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div>
              <label
                htmlFor="user-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Your email (for safe test sends)
              </label>
              <input
                id="user-email"
                name="email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={profile.email}
                onChange={(e) =>
                  onChangeProfile({ ...profile, email: e.target.value })
                }
                placeholder="you@domain.com"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="user-headline"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              One-line headline
            </label>
            <input
              id="user-headline"
              name="headline"
              type="text"
              value={profile.headline}
              onChange={(e) =>
                onChangeProfile({ ...profile, headline: e.target.value })
              }
              placeholder="e.g., Founding Full-Stack Engineer · Next.js, Python & AI Agents"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          {/* Resume PDF / Text Upload */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="resume-file-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Upload your resume (PDF or TXT)
              </label>
              {profile.resumeFileName && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {profile.resumeFileName}
                </span>
              )}
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={`rounded-xl border-2 border-dashed p-4 transition-colors ${
                isDragging
                  ? "border-blue-500 bg-blue-50/70"
                  : "border-slate-300 bg-slate-50/60 hover:bg-slate-50"
              }`}
            >
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-700 shadow-xs">
                    {profile.resumeFileName ? (
                      <FileUp className="h-5 w-5 text-blue-600" aria-hidden="true" />
                    ) : (
                      <Upload className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="text-left">
                    <p className="text-sm font-medium text-slate-800">
                      {isParsing
                        ? "Extracting text & facts from PDF..."
                        : profile.resumeFileName
                          ? `Loaded ${profile.resumeFileName}`
                          : "Drag and drop your resume PDF here"}
                    </p>
                    <p className="text-xs text-slate-500">
                      Parsed locally using unpdf — zero external API calls
                    </p>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  id="resume-file-input"
                  name="resume"
                  type="file"
                  accept=".pdf,.txt,.md"
                  className="visually-hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Choose PDF / TXT
                </button>
              </div>
            </div>

            {uploadError && (
              <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                {uploadError}
              </p>
            )}

            <div className="mt-3">
              <label
                htmlFor="resume-text"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Or paste / edit extracted resume text
              </label>
              <textarea
                id="resume-text"
                name="resumeText"
                rows={4}
                value={profile.resumeText}
                onChange={(e) =>
                  onChangeProfile({ ...profile, resumeText: e.target.value })
                }
                onBlur={() => void onReparse()}
                placeholder="Paste education, internships, tech stack, and shipped projects..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-800 leading-relaxed placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Mapped-style Questions */}
          <fieldset className="space-y-4 border-t border-slate-200 pt-5">
            <legend className="text-sm font-bold text-slate-900">
              A few quick answers (used for personalisation hooks)
            </legend>

            <div>
              <label
                htmlFor="ans-campus"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Where did you grow up or go to college, and which city are you targeting?
              </label>
              <input
                id="ans-campus"
                name="hometownAndCampus"
                type="text"
                value={profile.answers.hometownAndCampus}
                onChange={(e) =>
                  onChangeProfile({
                    ...profile,
                    answers: {
                      ...profile.answers,
                      hometownAndCampus: e.target.value,
                    },
                  })
                }
                onBlur={() => void onReparse()}
                placeholder="e.g., Grew up in Mumbai, studied at IIT Bombay, moving to Bengaluru"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="ans-outside"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                What do you spend real time on outside school or work?
              </label>
              <textarea
                id="ans-outside"
                name="outsideWorkAndInterests"
                rows={3}
                value={profile.answers.outsideWorkAndInterests}
                onChange={(e) =>
                  onChangeProfile({
                    ...profile,
                    answers: {
                      ...profile.answers,
                      outsideWorkAndInterests: e.target.value,
                    },
                  })
                }
                onBlur={() => void onReparse()}
                placeholder="e.g., Building open-source AI devtools on weekends, 10K running, chess, hackathons..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="ans-targets"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Which roles and Indian startup sectors excite you most?
              </label>
              <input
                id="ans-targets"
                name="targetRolesAndSectors"
                type="text"
                value={profile.answers.targetRolesAndSectors}
                onChange={(e) =>
                  onChangeProfile({
                    ...profile,
                    answers: {
                      ...profile.answers,
                      targetRolesAndSectors: e.target.value,
                    },
                  })
                }
                onBlur={() => void onReparse()}
                placeholder="e.g., Founding Full-Stack Engineer at Seed/Series A AI & Agents, DevTools, or Fintech startups"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => void onReparse()}
              disabled={isParsing}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {isParsing ? "Syncing..." : "Save & Sync to SQLite"}
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              Find Ranked Founders
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Right Column: Mapped-inspired "What Waypoint read" Live Card */}
        <aside className="card-surface p-5 sm:p-6 space-y-5 lg:col-span-5 lg:sticky lg:top-20">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                What Waypoint read
              </h2>
              <p className="text-xs text-slate-500">
                {profile.facts.length} structured facts used for ranking &amp; grounding
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
              Live Sync
            </span>
          </div>

          {profile.facts.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
              Facts extracted from your CV and answers appear here instantaneously as
              you type. Upload a PDF or pick a sample persona above.
            </p>
          ) : (
            <div className="space-y-4">
              <FactGroup title="From your resume" facts={resumeFacts} />
              <FactGroup title="From your answers" facts={answerFacts} />
            </div>
          )}

          {profile.answers.outsideWorkAndInterests.trim() && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Detected hooks in your story
              </p>
              <p className="text-xs leading-relaxed text-slate-700">
                {renderHighlightedText(
                  profile.answers.outsideWorkAndInterests,
                  highlightedPhrases
                )}
              </p>
            </div>
          )}

          <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 p-3.5 text-xs text-blue-900 leading-relaxed">
            <strong>Zero-hallucination guarantee:</strong> Every cold email drafted in
            Step 3 is strictly constrained to these verified facts plus the founder&apos;s
            sourced profile — never invented claims.
          </div>
        </aside>
      </div>
    </div>
  );
}
