import type {
  Founder,
  RankedFounderMatch,
  SharedHook,
  Startup,
  UserProfile,
} from "@/types/waypoint";

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9+.#\s]/g, " ").trim();
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function computeCosineSimilarity(aTokens: string[], bTokens: string[]): number {
  if (aTokens.length === 0 || bTokens.length === 0) return 0;
  const freqA = new Map<string, number>();
  const freqB = new Map<string, number>();
  for (const t of aTokens) freqA.set(t, (freqA.get(t) ?? 0) + 1);
  for (const t of bTokens) freqB.set(t, (freqB.get(t) ?? 0) + 1);

  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const [k, v] of freqA) {
    magA += v * v;
    if (freqB.has(k)) dot += v * (freqB.get(k) ?? 0);
  }
  for (const v of freqB.values()) magB += v * v;
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function extractCampusFamily(school: string): string | null {
  const s = norm(school);
  if (s.includes("iit ")) return "IIT Network";
  if (s.includes("bits")) return "BITS Pilani Network";
  if (s.includes("nit ") || s.includes("mnnit")) return "NIT Network";
  if (s.includes("iim ")) return "IIM Network";
  if (s.includes("iiit")) return "IIIT Network";
  if (s.includes("stanford")) return "Stanford";
  if (s.includes("anna") || s.includes("ceg") || s.includes("ssn")) return "Anna University / CEG";
  return null;
}

export function rankFoundersForUser(
  profile: UserProfile,
  startups: Startup[],
  founders: Founder[]
): RankedFounderMatch[] {
  const startupMap = new Map(startups.map((s) => [s.id, s]));

  const userSchools = profile.facts
    .filter((f) => f.category === "Education" && f.label === "School")
    .map((f) => f.value);
  const userCompanies = profile.facts
    .filter((f) => f.category === "Past Company")
    .map((f) => f.value);
  const userSkills = profile.facts
    .filter((f) => f.category === "Skill")
    .map((f) => f.value);
  const userDomains = profile.facts
    .filter((f) => f.category === "Domain")
    .map((f) => f.value);
  const userLocations = profile.facts
    .filter((f) => f.category === "Location")
    .map((f) => f.value);
  const userInterests = profile.facts
    .filter((f) => f.category === "Interests")
    .map((f) => f.value);

  const userCorpus = tokenize(
    `${profile.headline} ${profile.resumeText} ${profile.answers.hometownAndCampus} ${profile.answers.pastExperienceAndProjects} ${profile.answers.outsideWorkAndInterests} ${profile.answers.targetRolesAndSectors}`
  );

  const results: RankedFounderMatch[] = [];

  for (const founder of founders) {
    const startup = startupMap.get(founder.startupId);
    if (!startup) continue;

    const hooks: SharedHook[] = [];
    let score = 18; // baseline curated Indian startup relevance

    // 1. Education / Campus Network
    const founderSchools = founder.education.map((e) => e.school);
    let eduMatched = false;
    for (const uSchool of userSchools) {
      for (const fSchool of founderSchools) {
        if (norm(fSchool).includes(norm(uSchool)) || norm(uSchool).includes(norm(fSchool))) {
          hooks.push({
            dimension: "Education",
            label: uSchool,
            detail: `Both attended ${uSchool}`,
            weight: 30,
          });
          score += 30;
          eduMatched = true;
          break;
        }
      }
      if (eduMatched) break;
    }
    if (!eduMatched) {
      for (const uSchool of userSchools) {
        const uFam = extractCampusFamily(uSchool);
        if (!uFam) continue;
        const fFamMatch = founderSchools.find((fs) => extractCampusFamily(fs) === uFam);
        if (fFamMatch) {
          hooks.push({
            dimension: "Education",
            label: uFam,
            detail: `${uSchool} & ${fFamMatch} (${uFam})`,
            weight: 16,
          });
          score += 16;
          break;
        }
      }
    }

    // 2. Past Company / Ecosystem Overlap
    const founderCompanies = founder.experience.map((e) => e.company);
    let companyMatched = false;
    for (const uCo of userCompanies) {
      for (const fCo of founderCompanies) {
        const uClean = norm(uCo).split("/")[0].trim();
        if (norm(fCo).includes(uClean) || norm(founder.bio).includes(uClean)) {
          hooks.push({
            dimension: "Past Company",
            label: `Ex-${uCo}`,
            detail: `Shared ${uCo} background`,
            weight: 26,
          });
          score += 26;
          companyMatched = true;
          break;
        }
      }
      if (companyMatched) break;
    }
    if (!companyMatched && userCompanies.length > 0 && startup.backing.toLowerCase().includes("y combinator")) {
      if (userCompanies.some((c) => c.toLowerCase().includes("combinator"))) {
        hooks.push({
          dimension: "Past Company",
          label: "YC Ecosystem",
          detail: `${startup.name} is YC-backed (${startup.backing})`,
          weight: 14,
        });
        score += 14;
      }
    }

    // 3. Domain & Thesis Fit
    if (userDomains.includes(startup.sector)) {
      hooks.push({
        dimension: "Domain & Thesis",
        label: startup.sector,
        detail: `Matches your target focus in ${startup.sector}`,
        weight: 18,
      });
      score += 18;
    } else if (
      userDomains.some(
        (d) =>
          (d === "AI & Agents" && startup.sector === "DevTools & Infra") ||
          (d === "DevTools & Infra" && startup.sector === "AI & Agents")
      )
    ) {
      hooks.push({
        dimension: "Domain & Thesis",
        label: startup.sector,
        detail: `Adjacent to your AI/DevTools focus`,
        weight: 11,
      });
      score += 11;
    }

    // 4. Tech Stack Alignment
    const allFounderAndStartupSkills = Array.from(
      new Set([...founder.skills, ...startup.techStack])
    );
    const matchedSkills: string[] = [];
    for (const uSkill of userSkills) {
      const baseTokens = uSkill.split("/").map((s) => norm(s));
      const hit = allFounderAndStartupSkills.some((fs) =>
        baseTokens.some((bt) => bt.length > 1 && norm(fs).includes(bt))
      );
      if (hit) matchedSkills.push(uSkill);
    }
    if (matchedSkills.length > 0) {
      const topTwo = matchedSkills.slice(0, 2).join(" + ");
      const skillPts = Math.min(18, matchedSkills.length * 5);
      hooks.push({
        dimension: "Tech Stack",
        label: topTwo,
        detail: `Shared stack: ${matchedSkills.slice(0, 4).join(", ")}`,
        weight: skillPts,
      });
      score += skillPts;
    }

    // 5. City / Hub Proximity
    const hubMatch = userLocations.find(
      (loc) => norm(loc) === norm(startup.hq) || norm(founder.location).includes(norm(loc))
    );
    if (hubMatch) {
      hooks.push({
        dimension: "City / Hub",
        label: hubMatch,
        detail: `Both active in ${hubMatch}`,
        weight: 9,
      });
      score += 9;
    }

    // 6. Builder & Interests Signals
    const matchedInterests: string[] = [];
    for (const uInt of userInterests) {
      const base = norm(uInt).split("/")[0].trim();
      const inFounder =
        founder.interests.some((fi) => norm(fi).includes(base)) ||
        norm(founder.bio).includes(base) ||
        norm(startup.description).includes(base);
      if (inFounder) matchedInterests.push(uInt);
    }
    if (matchedInterests.length > 0) {
      const intPts = Math.min(15, matchedInterests.length * 6);
      hooks.push({
        dimension: "Builder & Interests",
        label: matchedInterests[0],
        detail: `Shared signal: ${matchedInterests.slice(0, 3).join(", ")}`,
        weight: intPts,
      });
      score += intPts;
    }

    // 7. Semantic TF-IDF cosine bonus across full text
    const targetCorpus = tokenize(
      `${founder.bio} ${founder.role} ${founder.skills.join(" ")} ${founder.interests.join(" ")} ${startup.name} ${startup.tagline} ${startup.description} ${startup.techStack.join(" ")}`
    );
    const cos = computeCosineSimilarity(userCorpus, targetCorpus);
    score += Math.round(cos * 22);

    // Early-stage founding leverage boost
    if (startup.stage === "Seed") score += 4;
    else if (startup.stage === "Series A") score += 2;

    hooks.sort((a, b) => b.weight - a.weight);

    const clampedScore = Math.max(35, Math.min(99, score));
    const topConnection = hooks[0]?.label ?? `${startup.sector} (${startup.stage})`;
    const extraConnectionCount = Math.max(0, hooks.length - 1);

    const relevanceSummary =
      hooks.length > 0
        ? hooks
            .slice(0, 3)
            .map((h) => h.detail)
            .join(" · ")
        : `${startup.stage} ${startup.sector} startup in ${startup.hq} hiring ${startup.openRoles[0] ?? "engineers"}`;

    results.push({
      rank: 0,
      founder,
      startup,
      score: clampedScore,
      topConnection,
      extraConnectionCount,
      hooks,
      relevanceSummary,
    });
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.hooks.length - a.hooks.length;
  });

  return results.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}
