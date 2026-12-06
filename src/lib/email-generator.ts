import type {
  EmailAngle,
  FollowUpStep,
  GeneratedEmail,
  GroundingClaim,
  RankedFounderMatch,
  UserProfile,
} from "@/types/waypoint";

function firstName(fullName: string): string {
  const cleaned = fullName.replace(/^Dr\.\s+/i, "").trim();
  return cleaned.split(/\s+/)[0] || fullName;
}

function pickUserFact(profile: UserProfile, category: string): string | undefined {
  return profile.facts.find((f) => f.category === category)?.value;
}

function buildDeterministicEmail(
  profile: UserProfile,
  match: RankedFounderMatch,
  angle: EmailAngle
): GeneratedEmail {
  const { founder, startup, hooks } = match;
  const fFirst = firstName(founder.name);
  const uFirst = firstName(profile.name || "there");

  const uSchool = pickUserFact(profile, "Education");
  const uCompany = pickUserFact(profile, "Past Company");
  const uSkills = profile.facts
    .filter((f) => f.category === "Skill")
    .map((f) => f.value)
    .slice(0, 3);
  const uRole =
    pickUserFact(profile, "Target Role") ??
    (profile.headline || "Full-Stack / Product Engineer");

  const primaryHook = hooks[0];
  const secondaryHook = hooks[1];
  const openRole = startup.openRoles[0] ?? "Founding Engineer";

  const groundingAudit: GroundingClaim[] = [];

  // Build grounded connection sentence (also returned as highlightedPhrase)
  let connectionSentence = "";
  if (primaryHook?.dimension === "Education") {
    const fSchool = founder.education[0]?.school ?? "the same campus network";
    connectionSentence = `I noticed we share the ${fSchool} connection — I'm currently ${uSchool ? `from ${uSchool}` : "finishing up my degree"} and have been following how you scaled ${startup.name}.`;
    groundingAudit.push({
      claim: `Shared campus background (${fSchool})`,
      evidence: `${founder.name} education: ${fSchool} ↔ User fact: ${uSchool ?? "Resume"}`,
    });
  } else if (primaryHook?.dimension === "Past Company") {
    connectionSentence = `Coming from ${uCompany ?? "the same product engineering circle"}, I really admired your journey before ${startup.name} and how fast your team ships.`;
    groundingAudit.push({
      claim: `Shared company/ecosystem (${primaryHook.label})`,
      evidence: `${founder.name} experience ↔ User past company: ${uCompany ?? "Resume"}`,
    });
  } else if (primaryHook?.dimension === "Builder & Interests") {
    connectionSentence = `Outside work I spend a lot of time on ${primaryHook.label.toLowerCase()}, which immediately caught my eye in your background alongside what you're building at ${startup.name}.`;
    groundingAudit.push({
      claim: `Shared interest (${primaryHook.label})`,
      evidence: `Founder interests (${founder.interests.join(", ")}) ↔ User answers`,
    });
  } else if (primaryHook?.dimension === "Tech Stack") {
    connectionSentence = `I've been shipping production systems in ${primaryHook.label}, so seeing ${startup.name}'s stack (${startup.techStack.slice(0, 3).join(", ")}) immediately stood out.`;
    groundingAudit.push({
      claim: `Tech stack overlap (${primaryHook.label})`,
      evidence: `${startup.name} techStack: ${startup.techStack.join(", ")}`,
    });
  } else {
    connectionSentence = `I've been closely tracking ${startup.sector.toLowerCase()} startups in ${startup.hq}, and ${startup.name}'s approach to ${startup.tagline.toLowerCase()} stands out.`;
    groundingAudit.push({
      claim: `Sector & hub alignment (${startup.sector}, ${startup.hq})`,
      evidence: `${startup.name} metadata: ${startup.stage}, ${startup.hq}`,
    });
  }

  let subject = "";
  let body = "";

  const proofLine =
    uCompany && uSkills.length > 0
      ? `Previously I worked at ${uCompany} and shipped end-to-end products with ${uSkills.join(", ")}.`
      : uSkills.length > 0
        ? `I ship full-stack products end to end with ${uSkills.join(", ")}.`
        : `I've been building full-stack AI and web products end to end.`;

  if (uCompany) {
    groundingAudit.push({
      claim: `Experience at ${uCompany}`,
      evidence: "Extracted from user resume / background answers",
    });
  }
  if (uSkills.length > 0) {
    groundingAudit.push({
      claim: `Verified stack: ${uSkills.join(", ")}`,
      evidence: "Extracted from user resume skills section",
    });
  }
  groundingAudit.push({
    claim: `${startup.name} role & mission (${openRole})`,
    evidence: `Curated Indian Startup DB: ${startup.tagline}`,
  });

  if (angle === "shared_connection") {
    subject = `${primaryHook ? primaryHook.label : startup.sector} | ${uRole} interested in ${startup.name}`;
    body = `Hi ${fFirst},

I'm ${profile.name || uFirst}${uSchool ? ` (${uSchool})` : ""}, and I'm reaching out because I'd love to contribute as a ${openRole} at ${startup.name}.

${connectionSentence}

${proofLine}${secondaryHook ? ` It also looks like we overlap on ${secondaryHook.label.toLowerCase()}.` : ""}

Would you be open to a quick 15-minute chat this week about what you're building next at ${startup.name}? Happy to share a quick demo or product teardown beforehand.

Best,
${uFirst}`;
  } else if (angle === "product_builder") {
    subject = `Quick product note for ${startup.name} (${primaryHook ? primaryHook.label : startup.hq})`;
    body = `Hi ${fFirst},

I'm ${profile.name || uFirst} — I spent time exploring ${startup.name} (${startup.website.replace("https://", "")}) and love how you're tackling ${startup.tagline.toLowerCase()}.

${connectionSentence}

${proofLine} I'd be excited to take full ownership of high-leverage product & ${startup.techStack[0] ?? "TypeScript"} workflows as a ${openRole}.

Open to a brief 15-minute call this week? Either way, cheering for the ${startup.name} team!

Best,
${uFirst}`;
  } else {
    subject = `${openRole} @ ${startup.name} — ${uFirst}${uSchool ? ` (${uSchool})` : ""}`;
    body = `Hi ${fFirst},

I'm ${profile.name || uFirst}, a ${uRole} looking to join an ambitious ${startup.stage} team in ${startup.hq}.

${connectionSentence}

${proofLine} I thrive in zero-to-one environments where engineers talk to users and ship daily.

Could we grab 15 minutes this week to explore if I can help accelerate ${startup.name}'s roadmap?

Best,
${uFirst}`;
  }

  const wordCount = body.trim().split(/\s+/).length;

  const proofOfWorkNote = `Idea I'd love to ship in week 1 at ${startup.name}: a lightweight ${startup.techStack[0] ?? "TypeScript"} + ${startup.techStack[1] ?? "Next.js"} prototype improving developer onboarding around "${startup.tagline}".`;

  const followUps: FollowUpStep[] = [
    {
      dayOffset: 4,
      label: "Day 4 · Short Bump",
      subject: `Re: ${subject}`,
      body: `Hi ${fFirst},\n\nBumping this briefly in case it got buried — still super excited about what you're building at ${startup.name} (${startup.stage}) and would love 15 minutes to chat about ${openRole} opportunities.\n\nBest,\n${uFirst}`,
    },
    {
      dayOffset: 9,
      label: "Day 9 · Value-First Close",
      subject: `Re: ${subject}`,
      body: `Hi ${fFirst},\n\nLast ping from me — I put together a quick technical note on ${startup.name}'s ${startup.techStack.slice(0, 2).join(" / ")} workflow. Happy to send the link over if it's helpful, and wishing the team huge momentum!\n\nBest,\n${uFirst}`,
    },
  ];

  return {
    founderId: founder.id,
    subject,
    body,
    highlightedPhrase: connectionSentence,
    angle,
    engine: "deterministic-grounded",
    modelName: "Waypoint Grounded Composer v2",
    wordCount,
    groundingAudit,
    proofOfWorkNote,
    followUps,
  };
}

async function tryOllamaDraft(
  profile: UserProfile,
  match: RankedFounderMatch,
  angle: EmailAngle,
  fallback: GeneratedEmail
): Promise<GeneratedEmail | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    const { founder, startup, hooks } = match;
    const prompt = `Write a concise, genuine, zero-fluff cold email (90-115 words) from ${profile.name} to ${founder.name} (${founder.role} at ${startup.name} in ${startup.hq}).
Strict rules:
- Use ONLY facts provided below. Never invent metrics, awards, or mutual friends.
- Angle: ${angle}
- User facts: ${profile.facts.map((f) => `${f.label}: ${f.value}`).join("; ")}
- Founder bio: ${founder.bio}
- Startup: ${startup.name} — ${startup.tagline} (${startup.stage}, stack: ${startup.techStack.join(", ")})
- Verified shared hooks: ${hooks.map((h) => h.detail).join("; ")}
Return JSON with keys: "subject", "body", "highlightedPhrase" (one exact sentence from body referencing the shared connection).`;

    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3.2",
        prompt,
        format: "json",
        stream: false,
      }),
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const data = (await res.json()) as { response?: string };
    if (!data.response) return null;

    const parsed = JSON.parse(data.response) as {
      subject?: string;
      body?: string;
      highlightedPhrase?: string;
    };
    if (!parsed.subject || !parsed.body) return null;

    const body = parsed.body.trim();
    const highlightedPhrase =
      parsed.highlightedPhrase && body.includes(parsed.highlightedPhrase)
        ? parsed.highlightedPhrase
        : fallback.highlightedPhrase;

    return {
      founderId: founder.id,
      subject: parsed.subject.trim(),
      body,
      highlightedPhrase,
      angle,
      engine: "ollama-local",
      modelName: "Ollama (llama3.2 local)",
      wordCount: body.split(/\s+/).length,
      groundingAudit: fallback.groundingAudit,
      proofOfWorkNote: fallback.proofOfWorkNote,
      followUps: fallback.followUps,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generatePersonalizedEmail(
  profile: UserProfile,
  match: RankedFounderMatch,
  angle: EmailAngle = "shared_connection",
  preferOllama = false
): Promise<GeneratedEmail> {
  const deterministic = buildDeterministicEmail(profile, match, angle);
  if (!preferOllama) {
    return deterministic;
  }
  const ollamaResult = await tryOllamaDraft(profile, match, angle, deterministic);
  return ollamaResult ?? deterministic;
}
