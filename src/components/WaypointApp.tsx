"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { INDIAN_FOUNDERS, INDIAN_STARTUPS } from "@/data/indian_startups";
import { rankFoundersForUser } from "@/lib/matcher";
import {
  extractFactsForProfile,
  SAMPLE_DEMO_PROFILE,
  type DemoPersona,
} from "@/lib/resume-parser";
import type {
  ActivityEvent,
  AuthUser,
  EmailAngle,
  Founder,
  GeneratedEmail,
  IndianHub,
  OutreachRecord,
  OutreachStatus,
  Startup,
  StartupSector,
  StartupStage,
  UserProfile,
  WorkspacePayload,
} from "@/types/waypoint";
import { BackgroundView } from "./BackgroundView";
import { DatabaseView } from "./DatabaseView";
import { OutreachView } from "./OutreachView";
import { OverviewView } from "./OverviewView";
import { PeopleView } from "./PeopleView";
import { ReviewAndProfileView } from "./ReviewAndProfileView";
import { TestSendDialog } from "./TestSendDialog";
import { TopNav, type AppTab } from "./TopNav";

const BLANK_PROFILE: UserProfile = {
  name: "",
  email: "",
  headline: "",
  resumeFileName: "",
  resumeText: "",
  answers: {
    hometownAndCampus: "",
    pastExperienceAndProjects: "",
    outsideWorkAndInterests: "",
    targetRolesAndSectors: "",
  },
  facts: [],
};

export function WaypointApp() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AppTab>("overview");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [dbEngine, setDbEngine] = useState<"sqlite" | "json-fallback">("sqlite");
  const [profile, setProfile] = useState<UserProfile>(SAMPLE_DEMO_PROFILE);
  const [highlightedPhrases, setHighlightedPhrases] = useState<string[]>([
    "open-source",
    "running",
    "chess",
    "hackathons",
  ]);
  const [isParsing, setIsParsing] = useState(false);

  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [customStartups, setCustomStartups] = useState<Startup[]>([]);
  const [customFounders, setCustomFounders] = useState<Founder[]>([]);
  const [activities, setActivities] = useState<ActivityEvent[]>([]);

  const [selectedFounderId, setSelectedFounderId] = useState<string | null>(null);
  const [draftsByFounder, setDraftsByFounder] = useState<
    Record<string, GeneratedEmail>
  >({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [ollamaAvailable, setOllamaAvailable] = useState(false);
  const [preferOllama, setPreferOllama] = useState(false);

  const [outreachRecords, setOutreachRecords] = useState<OutreachRecord[]>([]);
  const [testSendOpen, setTestSendOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  // Load authenticated workspace from SQLite backend on mount
  useEffect(() => {
    let active = true;
    fetch("/api/workspace")
      .then((r) => r.json())
      .then((data: WorkspacePayload) => {
        if (!active || !data?.user) return;
        setUser(data.user);
        setDbEngine(data.dbEngine);
        setProfile(data.profile);
        setOutreachRecords(data.outreachRecords || []);
        setBookmarks(data.bookmarks || []);
        setCustomStartups(data.customStartups || []);
        setCustomFounders(data.customFounders || []);
        setActivities(data.activities || []);

        const ex = extractFactsForProfile(
          data.profile.resumeText,
          data.profile.answers
        );
        setHighlightedPhrases(ex.highlightedAnswerPhrases);
        // If new user has no facts yet, guide directly to Background onboarding
        if (!data.user.isDemo && data.profile.facts.length === 0) {
          setActiveTab("background");
        }
      })
      .catch(() => {});

    fetch("/api/ollama-status")
      .then((r) => r.json())
      .then((d: { available?: boolean }) => {
        if (active) setOllamaAvailable(Boolean(d.available));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const allStartups = useMemo(
    () => [...customStartups, ...INDIAN_STARTUPS],
    [customStartups]
  );

  const allFounders = useMemo(
    () => [...customFounders, ...INDIAN_FOUNDERS],
    [customFounders]
  );

  const matches = useMemo(
    () => rankFoundersForUser(profile, allStartups, allFounders),
    [profile, allStartups, allFounders]
  );

  const currentMatch = useMemo(() => {
    if (selectedFounderId) {
      const found = matches.find((m) => m.founder.id === selectedFounderId);
      if (found) return found;
    }
    return matches[0];
  }, [matches, selectedFounderId]);

  const outreachMap = useMemo(() => {
    const map: Record<string, OutreachRecord> = {};
    for (const r of outreachRecords) map[r.founderId] = r;
    return map;
  }, [outreachRecords]);

  const syncProfileToServer = useCallback(
    async (nextProfile: UserProfile, logTitle?: string) => {
      const res = await fetch("/api/workspace", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: nextProfile, logTitle }),
      });
      if (res.ok) {
        const data = (await res.json()) as { activities?: ActivityEvent[] };
        if (data.activities) setActivities(data.activities);
      }
    },
    []
  );

  const generateDraftForFounder = useCallback(
    async (
      founderId: string,
      angle: EmailAngle = "shared_connection",
      useOllama = preferOllama
    ) => {
      setIsGenerating(true);
      try {
        const res = await fetch("/api/generate-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile,
            founderId,
            angle,
            preferOllama: useOllama,
          }),
        });
        const data = (await res.json()) as { draft?: GeneratedEmail };
        if (data.draft) {
          setDraftsByFounder((prev) => ({
            ...prev,
            [founderId]: data.draft!,
          }));
        }
      } finally {
        setIsGenerating(false);
      }
    },
    [profile, preferOllama]
  );

  async function handleUploadFile(file: File) {
    setIsParsing(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("answers", JSON.stringify(profile.answers));
      const res = await fetch("/api/parse-resume", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to parse file");

      const nextProfile: UserProfile = {
        ...profile,
        name: profile.name || data.inferredName || profile.name,
        email: profile.email || data.inferredEmail || profile.email,
        resumeFileName: data.resumeFileName || file.name,
        resumeText: data.resumeText || "",
        facts: data.facts || [],
      };

      setProfile(nextProfile);
      setHighlightedPhrases(data.highlightedAnswerPhrases || []);
      setDraftsByFounder({});
      await syncProfileToServer(
        nextProfile,
        `Parsed ${nextProfile.resumeFileName || "resume"}`
      );
      showToast(`Extracted ${nextProfile.facts.length} facts from ${file.name}`);
    } finally {
      setIsParsing(false);
    }
  }

  async function handleReparse() {
    setIsParsing(true);
    try {
      const res = await fetch("/api/parse-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: profile.resumeText,
          resumeFileName: profile.resumeFileName,
          answers: profile.answers,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        const nextProfile: UserProfile = {
          ...profile,
          facts: data.facts || [],
        };
        setProfile(nextProfile);
        setHighlightedPhrases(data.highlightedAnswerPhrases || []);
        setDraftsByFounder({});
        await syncProfileToServer(nextProfile, "Updated background facts");
      }
    } finally {
      setIsParsing(false);
    }
  }

  function handleSelectPersona(persona: DemoPersona) {
    setProfile(persona.profile);
    const ex = extractFactsForProfile(
      persona.profile.resumeText,
      persona.profile.answers
    );
    setHighlightedPhrases(ex.highlightedAnswerPhrases);
    setDraftsByFounder({});
    void syncProfileToServer(persona.profile, `Switched profile: ${persona.label}`);
    showToast(`Loaded ${persona.label}`);
  }

  function handleLiveProfileChange(next: UserProfile) {
    const ex = extractFactsForProfile(next.resumeText, next.answers);
    setProfile({ ...next, facts: ex.facts });
    setHighlightedPhrases(ex.highlightedAnswerPhrases);
  }

  function handleResetBlank() {
    setProfile(BLANK_PROFILE);
    setHighlightedPhrases([]);
    setDraftsByFounder({});
    void syncProfileToServer(BLANK_PROFILE);
  }

  function handleSelectFounder(founderId: string) {
    setSelectedFounderId(founderId);
    setActiveTab("review");
    if (!draftsByFounder[founderId]) {
      void generateDraftForFounder(founderId, "shared_connection");
    }
  }

  function handleSelectTab(tab: AppTab) {
    setActiveTab(tab);
    if (
      tab === "review" &&
      currentMatch &&
      !draftsByFounder[currentMatch.founder.id]
    ) {
      void generateDraftForFounder(currentMatch.founder.id, "shared_connection");
    }
  }

  async function handleToggleBookmark(founderId: string, founderName: string) {
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ founderId, founderName }),
    });
    if (res.ok) {
      const data = (await res.json()) as { bookmarks: string[] };
      setBookmarks(data.bookmarks);
    }
  }

  async function handleBatchGenerate(founderIds: string[]) {
    setIsBatchGenerating(true);
    try {
      const res = await fetch("/api/generate-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          founderIds,
          angle: "shared_connection",
          preferOllama,
        }),
      });
      const data = (await res.json()) as {
        count?: number;
        drafts?: Record<string, GeneratedEmail>;
        activities?: ActivityEvent[];
      };
      if (res.ok && data.drafts) {
        setDraftsByFounder((prev) => ({ ...prev, ...data.drafts }));
        if (data.activities) setActivities(data.activities);
        const outRes = await fetch("/api/outreach");
        const outData = (await outRes.json()) as { records?: OutreachRecord[] };
        if (outData.records) setOutreachRecords(outData.records);

        setSelectedFounderId(founderIds[0]);
        setActiveTab("review");
        showToast(`Generated ${data.count} grounded drafts & queued in tracker`);
      }
    } finally {
      setIsBatchGenerating(false);
    }
  }

  async function handleAddCustomStartup(payload: {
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
  }) {
    const res = await fetch("/api/custom-startups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to add startup");

    setCustomStartups(data.customStartups || []);
    setCustomFounders(data.customFounders || []);
    if (data.activities) setActivities(data.activities);
    showToast(`Added ${payload.startupName} with live DNS MX check`);
  }

  async function saveOutreachRecord(
    status: OutreachStatus,
    extra?: { previewUrl?: string; deliveredTo?: string }
  ) {
    if (!currentMatch) return;
    const f = currentMatch.founder;
    const s = currentMatch.startup;
    const currentDraft = draftsByFounder[f.id];

    const record: OutreachRecord = {
      id: `outreach-${f.id}`,
      founderId: f.id,
      founderName: f.name,
      founderRole: f.role,
      startupName: s.name,
      startupSector: s.sector,
      targetEmail: f.email,
      testRecipientEmail: extra?.deliveredTo ?? outreachMap[f.id]?.testRecipientEmail,
      subject: currentDraft?.subject ?? `Intro from ${profile.name || "Candidate"}`,
      body: currentDraft?.body ?? "",
      topConnection: currentMatch.topConnection,
      status,
      notes:
        outreachMap[f.id]?.notes ??
        (extra?.deliveredTo ? `Test sent to ${extra.deliveredTo}` : ""),
      previewUrl: extra?.previewUrl ?? outreachMap[f.id]?.previewUrl,
      angle: currentDraft?.angle,
      createdAt: outreachMap[f.id]?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const res = await fetch("/api/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ record }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        records?: OutreachRecord[];
        activities?: ActivityEvent[];
      };
      if (data.records) setOutreachRecords(data.records);
      if (data.activities) setActivities(data.activities);
    }
  }

  function handleUpdateOutreachRecord(
    founderId: string,
    patch: { status?: OutreachStatus; notes?: string }
  ) {
    setOutreachRecords((prev) =>
      prev.map((r) =>
        r.founderId === founderId
          ? { ...r, ...patch, updatedAt: new Date().toISOString() }
          : r
      )
    );
    fetch("/api/outreach", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ founderId, ...patch }),
    })
      .then((r) => r.json())
      .then((d: { activities?: ActivityEvent[] }) => {
        if (d.activities) setActivities(d.activities);
      })
      .catch(() => {});
  }

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const activeDraft = currentMatch
    ? draftsByFounder[currentMatch.founder.id] ?? null
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        peopleCount={matches.length}
        outreachCount={outreachRecords.length}
        startupCount={allStartups.length}
        ollamaAvailable={ollamaAvailable}
        user={user}
        dbEngine={dbEngine}
        onSignOut={handleSignOut}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      )}

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8"
      >
        {activeTab === "overview" && (
          <OverviewView
            user={user}
            profile={profile}
            matches={matches}
            startups={allStartups}
            outreachRecords={outreachRecords}
            bookmarks={bookmarks}
            activities={activities}
            dbEngine={dbEngine}
            onNavigateTab={handleSelectTab}
            onSelectFounder={handleSelectFounder}
          />
        )}

        {activeTab === "background" && (
          <BackgroundView
            profile={profile}
            highlightedPhrases={highlightedPhrases}
            isParsing={isParsing}
            onChangeProfile={handleLiveProfileChange}
            onUploadFile={handleUploadFile}
            onReparse={handleReparse}
            onSelectPersona={handleSelectPersona}
            onResetBlank={handleResetBlank}
            onProceedToPeople={async () => {
              await handleReparse();
              setActiveTab("people");
            }}
          />
        )}

        {activeTab === "people" && (
          <PeopleView
            matches={matches}
            outreachMap={outreachMap}
            bookmarks={bookmarks}
            selectedFounderId={currentMatch?.founder.id ?? null}
            isBatchGenerating={isBatchGenerating}
            onSelectFounder={handleSelectFounder}
            onToggleBookmark={handleToggleBookmark}
            onBatchGenerate={handleBatchGenerate}
          />
        )}

        {activeTab === "review" && currentMatch && (
          <ReviewAndProfileView
            profile={profile}
            matches={matches}
            currentMatch={currentMatch}
            draft={activeDraft}
            isGenerating={isGenerating}
            ollamaAvailable={ollamaAvailable}
            preferOllama={preferOllama}
            onToggleOllama={(val) => {
              setPreferOllama(val);
              void generateDraftForFounder(
                currentMatch.founder.id,
                activeDraft?.angle ?? "shared_connection",
                val
              );
            }}
            onSelectFounderId={(fId) => {
              setSelectedFounderId(fId);
              if (!draftsByFounder[fId]) {
                void generateDraftForFounder(fId, "shared_connection");
              }
            }}
            onChangeAngle={(angle) => {
              void generateDraftForFounder(currentMatch.founder.id, angle);
            }}
            onUpdateDraftText={(subject, body) => {
              const fId = currentMatch.founder.id;
              setDraftsByFounder((prev) => {
                const existing = prev[fId];
                if (!existing) return prev;
                return {
                  ...prev,
                  [fId]: {
                    ...existing,
                    subject,
                    body,
                    wordCount: body.trim().split(/\s+/).length,
                  },
                };
              });
            }}
            onRegenerate={() => {
              void generateDraftForFounder(
                currentMatch.founder.id,
                activeDraft?.angle ?? "shared_connection"
              );
            }}
            onSaveOutreachDraft={(status = "Drafted") => {
              void saveOutreachRecord(status);
              setActiveTab("outreach");
            }}
            onSaveAndNext={() => {
              void saveOutreachRecord("Reviewed");
              const idx = matches.findIndex(
                (m) => m.founder.id === currentMatch.founder.id
              );
              const next = idx >= 0 && idx < matches.length - 1 ? matches[idx + 1] : null;
              if (next) {
                setSelectedFounderId(next.founder.id);
                if (!draftsByFounder[next.founder.id]) {
                  void generateDraftForFounder(next.founder.id, "shared_connection");
                }
                showToast(`Saved ${currentMatch.founder.name} -> Reviewing #${next.rank}`);
              }
            }}
            onOpenTestSend={() => setTestSendOpen(true)}
            existingRecord={outreachMap[currentMatch.founder.id]}
          />
        )}

        {activeTab === "outreach" && (
          <OutreachView
            records={outreachRecords}
            onUpdateRecord={handleUpdateOutreachRecord}
            onOpenFounder={handleSelectFounder}
          />
        )}

        {activeTab === "database" && (
          <DatabaseView
            startups={allStartups}
            founders={allFounders}
            onOpenFounder={handleSelectFounder}
            onAddCustomStartup={handleAddCustomStartup}
          />
        )}
      </main>

      {currentMatch && (
        <TestSendDialog
          key={`${profile.email}-${currentMatch.founder.id}`}
          open={testSendOpen}
          onClose={() => setTestSendOpen(false)}
          defaultRecipientEmail={profile.email || ""}
          senderName={profile.name || "Waypoint User"}
          founderName={currentMatch.founder.name}
          founderEmail={currentMatch.founder.email}
          startupName={currentMatch.startup.name}
          subject={activeDraft?.subject ?? ""}
          body={activeDraft?.body ?? ""}
          onSuccessSent={(res) => {
            void saveOutreachRecord("Test Sent", {
              deliveredTo: res.deliveredTo,
              previewUrl: res.previewUrl,
            });
          }}
        />
      )}

      <footer className="border-t border-slate-200/80 bg-white/70 py-4 text-center text-xs text-slate-500">
        Waypoint · Built for Proofr Founding Full-Stack Tech. Internship Assignment · Zero API keys required · Safe Test Mode (never emails real founders)
      </footer>
    </div>
  );
}
