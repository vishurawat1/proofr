import type {
  ExtractedFact,
  FactCategory,
  FactSource,
  UserAnswers,
  UserProfile,
} from "@/types/waypoint";

interface VocabularyRule {
  canonical: string;
  aliases: string[];
  category: FactCategory;
}

const EDUCATION_RULES: VocabularyRule[] = [
  { canonical: "IIT Bombay", aliases: ["iit bombay", "iitb", "indian institute of technology bombay"], category: "Education" },
  { canonical: "IIT Delhi", aliases: ["iit delhi", "iitd", "indian institute of technology delhi"], category: "Education" },
  { canonical: "IIT Madras", aliases: ["iit madras", "iitm", "indian institute of technology madras"], category: "Education" },
  { canonical: "IIT Kanpur", aliases: ["iit kanpur", "iitk", "indian institute of technology kanpur"], category: "Education" },
  { canonical: "IIT Kharagpur", aliases: ["iit kharagpur", "iitkgp", "indian institute of technology kharagpur"], category: "Education" },
  { canonical: "IIT Roorkee", aliases: ["iit roorkee", "iitr", "indian institute of technology roorkee"], category: "Education" },
  { canonical: "IIT Guwahati", aliases: ["iit guwahati", "iitg", "indian institute of technology guwahati"], category: "Education" },
  { canonical: "BITS Pilani", aliases: ["bits pilani", "bits goa", "bits hyderabad", "birla institute of technology and science"], category: "Education" },
  { canonical: "NIT Surathkal", aliases: ["nit surathkal", "nitk", "nit karnataka"], category: "Education" },
  { canonical: "NIT Trichy", aliases: ["nit trichy", "nitt"], category: "Education" },
  { canonical: "MNNIT Allahabad", aliases: ["mnnit", "nit allahabad"], category: "Education" },
  { canonical: "IIIT Hyderabad", aliases: ["iiit hyderabad", "iiit-h", "iiith"], category: "Education" },
  { canonical: "IIM Bangalore", aliases: ["iim bangalore", "iimb"], category: "Education" },
  { canonical: "ISB Hyderabad", aliases: ["isb", "indian school of business"], category: "Education" },
  { canonical: "Anna University / CEG", aliases: ["anna university", "ceg", "college of engineering guindy", "ssn college"], category: "Education" },
  { canonical: "DTU / NSUT", aliases: ["dtu", "delhi technological university", "nsut", "nsit"], category: "Education" },
  { canonical: "PES University", aliases: ["pes university", "pesit"], category: "Education" },
  { canonical: "VIT Vellore", aliases: ["vit", "vellore institute of technology"], category: "Education" },
  { canonical: "SRM University", aliases: ["srm", "srm institute"], category: "Education" },
  { canonical: "Stanford University", aliases: ["stanford"], category: "Education" },
  { canonical: "Carnegie Mellon University", aliases: ["carnegie mellon", "cmu"], category: "Education" },
  { canonical: "Columbia University", aliases: ["columbia university"], category: "Education" },
  { canonical: "Georgia Tech", aliases: ["georgia tech", "georgia institute of technology"], category: "Education" },
  { canonical: "Delhi University", aliases: ["delhi university", "srcc", "st. stephen", "hindu college", "hansraj"], category: "Education" },
  { canonical: "Ashoka University", aliases: ["ashoka university"], category: "Education" },
];

const COMPANY_RULES: VocabularyRule[] = [
  { canonical: "Google", aliases: ["google"], category: "Past Company" },
  { canonical: "Microsoft", aliases: ["microsoft", "microsoft research"], category: "Past Company" },
  { canonical: "Meta", aliases: ["meta", "facebook"], category: "Past Company" },
  { canonical: "Amazon / AWS", aliases: ["amazon", "aws"], category: "Past Company" },
  { canonical: "Atlassian", aliases: ["atlassian"], category: "Past Company" },
  { canonical: "Uber", aliases: ["uber"], category: "Past Company" },
  { canonical: "Cloudflare", aliases: ["cloudflare"], category: "Past Company" },
  { canonical: "Postman", aliases: ["postman"], category: "Past Company" },
  { canonical: "Razorpay", aliases: ["razorpay"], category: "Past Company" },
  { canonical: "Flipkart", aliases: ["flipkart"], category: "Past Company" },
  { canonical: "Zomato", aliases: ["zomato"], category: "Past Company" },
  { canonical: "Swiggy", aliases: ["swiggy"], category: "Past Company" },
  { canonical: "Dunzo", aliases: ["dunzo"], category: "Past Company" },
  { canonical: "Freshworks", aliases: ["freshworks"], category: "Past Company" },
  { canonical: "BrowserStack", aliases: ["browserstack"], category: "Past Company" },
  { canonical: "Ather Energy", aliases: ["ather energy", "ather"], category: "Past Company" },
  { canonical: "Nutanix", aliases: ["nutanix"], category: "Past Company" },
  { canonical: "Rubrik", aliases: ["rubrik"], category: "Past Company" },
  { canonical: "Slack", aliases: ["slack"], category: "Past Company" },
  { canonical: "Disney+ Hotstar", aliases: ["hotstar", "disney+ hotstar"], category: "Past Company" },
  { canonical: "Practo", aliases: ["practo"], category: "Past Company" },
  { canonical: "InMobi", aliases: ["inmobi"], category: "Past Company" },
  { canonical: "Myntra", aliases: ["myntra"], category: "Past Company" },
  { canonical: "Y Combinator Startup", aliases: ["y combinator", "yc "], category: "Past Company" },
];

const SKILL_RULES: VocabularyRule[] = [
  { canonical: "TypeScript", aliases: ["typescript", "ts"], category: "Skill" },
  { canonical: "Next.js", aliases: ["next.js", "nextjs"], category: "Skill" },
  { canonical: "React", aliases: ["react", "reactjs", "react.js"], category: "Skill" },
  { canonical: "React Native", aliases: ["react native"], category: "Skill" },
  { canonical: "Node.js", aliases: ["node.js", "nodejs", "node"], category: "Skill" },
  { canonical: "Python", aliases: ["python"], category: "Skill" },
  { canonical: "FastAPI", aliases: ["fastapi"], category: "Skill" },
  { canonical: "PyTorch", aliases: ["pytorch"], category: "Skill" },
  { canonical: "Go", aliases: ["golang", " go ", "go,"], category: "Skill" },
  { canonical: "Rust", aliases: ["rust"], category: "Skill" },
  { canonical: "PostgreSQL", aliases: ["postgresql", "postgres"], category: "Skill" },
  { canonical: "GraphQL", aliases: ["graphql"], category: "Skill" },
  { canonical: "Docker / Kubernetes", aliases: ["docker", "kubernetes", "k8s"], category: "Skill" },
  { canonical: "WebRTC / WebSockets", aliases: ["webrtc", "websockets", "websocket"], category: "Skill" },
  { canonical: "AI Agents / LLMs", aliases: ["ai agents", "agentic", "llm", "llms", "rag", "langchain", "openai", "ollama"], category: "Skill" },
  { canonical: "Voice AI", aliases: ["voice ai", "whisper", "tts", "asr", "speech"], category: "Skill" },
  { canonical: "Tailwind CSS", aliases: ["tailwind", "tailwindcss"], category: "Skill" },
  { canonical: "Cloudflare Workers", aliases: ["cloudflare workers"], category: "Skill" },
  { canonical: "Vector Search", aliases: ["vector db", "pgvector", "qdrant", "pinecone", "embeddings"], category: "Skill" },
  { canonical: "Haskell / Functional", aliases: ["haskell", "purescript"], category: "Skill" },
  { canonical: "Product Design", aliases: ["product design", "figma", "ui/ux", "design engineering"], category: "Skill" },
];

const LOCATION_RULES: VocabularyRule[] = [
  { canonical: "Bengaluru", aliases: ["bengaluru", "bangalore", "blr", "hsr", "koramangala", "indiranagar"], category: "Location" },
  { canonical: "Delhi NCR", aliases: ["delhi", "new delhi", "gurugram", "gurgaon", "noida", "ncr"], category: "Location" },
  { canonical: "Mumbai", aliases: ["mumbai", "bombay", "powai", "bandra"], category: "Location" },
  { canonical: "Hyderabad", aliases: ["hyderabad", "hyd"], category: "Location" },
  { canonical: "Chennai", aliases: ["chennai", "madras"], category: "Location" },
  { canonical: "Pune", aliases: ["pune"], category: "Location" },
];

const DOMAIN_AND_INTEREST_RULES: VocabularyRule[] = [
  { canonical: "AI & Agents", aliases: ["ai", "artificial intelligence", "agents", "llm", "generative ai", "genai", "ml"], category: "Domain" },
  { canonical: "DevTools & Infra", aliases: ["devtools", "developer tools", "infra", "sdk", "api", "observability", "evals"], category: "Domain" },
  { canonical: "Fintech", aliases: ["fintech", "payments", "upi", "wealth", "treasury", "banking", "billing"], category: "Domain" },
  { canonical: "B2B SaaS", aliases: ["saas", "b2b", "workflow", "compliance", "enterprise"], category: "Domain" },
  { canonical: "Consumer & D2C", aliases: ["consumer", "d2c", "quick commerce", "marketplace"], category: "Domain" },
  { canonical: "DeepTech & EV", aliases: ["ev", "electric", "space", "satellite", "climate", "hardware", "robotics"], category: "Domain" },
  { canonical: "Health & Bio", aliases: ["health", "healthtech", "wearable", "diagnostics", "biotech"], category: "Domain" },
  { canonical: "Open Source", aliases: ["open source", "open-source", "oss", "github"], category: "Interests" },
  { canonical: "Hackathons", aliases: ["hackathon", "hackathons", "ethindia", "sih"], category: "Interests" },
  { canonical: "Indie Hacking", aliases: ["indie", "side project", "shipped", "micro-saas", "bootstrapped"], category: "Interests" },
  { canonical: "Running / Endurance", aliases: ["running", "marathon", "half marathon", "cycling", "triathlon", "fitness"], category: "Interests" },
  { canonical: "Chess", aliases: ["chess"], category: "Interests" },
  { canonical: "Cricket", aliases: ["cricket"], category: "Interests" },
  { canonical: "Music", aliases: ["music", "guitar", "piano", "production"], category: "Interests" },
  { canonical: "Design Craft", aliases: ["design", "typography", "animation", "ux"], category: "Interests" },
];

const ALL_RULES: VocabularyRule[] = [
  ...EDUCATION_RULES,
  ...COMPANY_RULES,
  ...SKILL_RULES,
  ...LOCATION_RULES,
  ...DOMAIN_AND_INTEREST_RULES,
];

function tokenize(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9+.#/\s-]/g, " ")
        .split(/\s+/)
        .filter((t) => t.length > 1)
    )
  );
}

function matchRule(textLower: string, paddedLower: string, rule: VocabularyRule): boolean {
  return rule.aliases.some((alias) => {
    const clean = alias.toLowerCase();
    if (clean.startsWith(" ") || clean.endsWith(" ")) {
      return paddedLower.includes(clean);
    }
    if (clean.length <= 3 && !clean.includes(".")) {
      const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(textLower);
    }
    return textLower.includes(clean);
  });
}

function extractFactsFromText(text: string, source: FactSource): ExtractedFact[] {
  if (!text.trim()) return [];
  const textLower = text.toLowerCase();
  const paddedLower = ` ${textLower.replace(/[\n\r,;()]+/g, " ")} `;
  const facts: ExtractedFact[] = [];
  const seen = new Set<string>();

  for (const rule of ALL_RULES) {
    if (matchRule(textLower, paddedLower, rule)) {
      const key = `${rule.category}:${rule.canonical}`;
      if (seen.has(key)) continue;
      seen.add(key);

      let label: string = rule.category;
      if (rule.category === "Education") label = "School";
      else if (rule.category === "Past Company") label = "Experience";
      else if (rule.category === "Skill") label = "Stack";
      else if (rule.category === "Location") label = "Hub";
      else if (rule.category === "Domain") label = "Sector Fit";
      else if (rule.category === "Interests") label = "Signal";

      facts.push({
        id: `${source}-${facts.length}-${rule.canonical.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        source,
        category: rule.category,
        label,
        value: rule.canonical,
        tokens: tokenize(`${rule.canonical} ${rule.aliases.join(" ")}`),
      });
    }
  }

  return facts;
}

function extractDegreeAndRoleLines(resumeText: string): ExtractedFact[] {
  const extras: ExtractedFact[] = [];
  const degreeMatch = resumeText.match(
    /\b(B\.?Tech|M\.?Tech|B\.?E\.?|Dual Degree|B\.?S\.?|M\.?S\.?|MBA|PGDM|BCA|MCA)[^\n,;]{0,55}/i
  );
  if (degreeMatch) {
    const val = degreeMatch[0].trim();
    extras.push({
      id: "resume-degree-line",
      source: "resume",
      category: "Education",
      label: "Degree",
      value: val,
      tokens: tokenize(val),
    });
  }
  const roleMatch = resumeText.match(
    /\b(Founding Engineer|Full[- ]Stack(?: Software)? Engineer|Software Engineer|Frontend Engineer|Backend Engineer|AI Engineer|Product Engineer|SDE[- ]?[12]?|Intern)\b/i
  );
  if (roleMatch) {
    extras.push({
      id: "resume-role-line",
      source: "resume",
      category: "Target Role",
      label: "Role",
      value: roleMatch[0].trim(),
      tokens: tokenize(roleMatch[0]),
    });
  }
  return extras;
}

export function extractFactsForProfile(
  resumeText: string,
  answers: UserAnswers
): {
  facts: ExtractedFact[];
  inferredName?: string;
  inferredEmail?: string;
  inferredHeadline?: string;
  highlightedAnswerPhrases: string[];
} {
  const resumeFacts = [
    ...extractDegreeAndRoleLines(resumeText),
    ...extractFactsFromText(resumeText, "resume"),
  ];

  const answersJoined = [
    answers.hometownAndCampus,
    answers.pastExperienceAndProjects,
    answers.outsideWorkAndInterests,
    answers.targetRolesAndSectors,
  ]
    .filter(Boolean)
    .join("\n");

  const answerFactsRaw = extractFactsFromText(answersJoined, "answers");
  const resumeKeys = new Set(resumeFacts.map((f) => `${f.category}:${f.value}`));
  const answerFacts = answerFactsRaw.filter(
    (f) => !resumeKeys.has(`${f.category}:${f.value}`)
  );

  // Also capture explicit role keywords from targetRolesAndSectors
  const targetRoleMatch = answers.targetRolesAndSectors.match(
    /\b(Founding Engineer|Full-Stack Engineer|Product Engineer|AI Engineer|Backend Engineer|Frontend Engineer|Growth Engineer)\b/i
  );
  if (targetRoleMatch) {
    answerFacts.unshift({
      id: "answers-target-role",
      source: "answers",
      category: "Target Role",
      label: "Target Role",
      value: targetRoleMatch[0],
      tokens: tokenize(targetRoleMatch[0]),
    });
  }

  // Infer name & email from resume header if present
  const emailMatch = resumeText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const firstNonEmptyLine = resumeText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 2 && l.length < 48 && !l.includes("@") && !/http/i.test(l));

  const highlightedAnswerPhrases = Array.from(
    new Set(
      ALL_RULES.flatMap((r) => r.aliases)
        .filter((alias) => alias.trim().length > 2)
        .filter((alias) =>
          answers.outsideWorkAndInterests.toLowerCase().includes(alias.trim().toLowerCase()) ||
          answers.pastExperienceAndProjects.toLowerCase().includes(alias.trim().toLowerCase())
        )
    )
  ).slice(0, 10);

  return {
    facts: [...resumeFacts.slice(0, 14), ...answerFacts.slice(0, 12)],
    inferredName: firstNonEmptyLine,
    inferredEmail: emailMatch ? emailMatch[0] : undefined,
    highlightedAnswerPhrases,
  };
}

export const SAMPLE_DEMO_PROFILE: UserProfile = {
  name: "Aarav Mehta",
  email: "aarav.mehta.demo@example.com",
  headline: "Final-year CS undergrad & Founding Full-Stack Engineer",
  resumeFileName: "Aarav_Mehta_Resume.pdf",
  resumeText: `Aarav Mehta
aarav.mehta.demo@example.com | Bengaluru / Mumbai
Education:
IIT Bombay — B.Tech in Computer Science & Engineering (2022 - 2026)
Experience:
Software Engineering Intern, Razorpay (Summer 2025) — Built merchant onboarding workflows and UPI checkout telemetry in TypeScript, React, and Go.
Full-Stack Builder, Open-Source AI Agent Tools (2024 - 2025) — Shipped Next.js + Python FastAPI workflows, MCP integrations, and LLM eval pipelines.
Skills:
TypeScript, Next.js, React, Node.js, Python, FastAPI, PostgreSQL, Tailwind CSS, Docker, AI Agents, Voice AI
Projects & Achievements:
- Finalist at ETHIndia & winner at IIT Bombay Techfest Hackathon
- Built an open-source voice-to-SQL assistant using Whisper and Cloudflare Workers`,
  answers: {
    hometownAndCampus: "Grew up in Mumbai, studying CS at IIT Bombay. Moving to Bengaluru after graduation.",
    pastExperienceAndProjects:
      "Interned at Razorpay on checkout & onboarding flows; built open-source AI agent evaluation tools and Next.js side projects.",
    outsideWorkAndInterests:
      "I ship open-source devtools on weekends, run 10Ks around Powai Lake, play rapid chess, and mentor freshmen at IIT Bombay hackathons.",
    targetRolesAndSectors:
      "Founding Full-Stack Engineer or Product Engineer at seed/Series A AI & Agents, DevTools & Infra, or Fintech startups in Bengaluru.",
  },
  facts: [],
};

// Pre-populate facts on the sample profile cleanly
SAMPLE_DEMO_PROFILE.facts = extractFactsForProfile(
  SAMPLE_DEMO_PROFILE.resumeText,
  SAMPLE_DEMO_PROFILE.answers
).facts;

export interface DemoPersona {
  id: string;
  label: string;
  subtitle: string;
  profile: UserProfile;
}

const BITS_PROFILE: UserProfile = {
  name: "Diya Iyer",
  email: "diya.iyer.demo@example.com",
  headline: "Product & Full-Stack Engineer · Ex-Postman Intern",
  resumeFileName: "Diya_Iyer_BITS_Resume.pdf",
  resumeText: `Diya Iyer
diya.iyer.demo@example.com | Bengaluru
Education:
BITS Pilani — B.E. in Computer Science (2022 - 2026)
Experience:
Software Engineering Intern, Postman (Summer 2025) — Built collaborative API collection diffing and React/TypeScript workspace flows.
Frontend Engineer Intern, Appsmith (Winter 2024) — Contributed to open-source canvas widgets in TypeScript and React.
Skills:
TypeScript, React, Next.js, Node.js, GraphQL, Docker, Tailwind CSS, Product Design, AI Agents`,
  answers: {
    hometownAndCampus: "Grew up in Chennai, studying CS at BITS Pilani, relocating to Bengaluru.",
    pastExperienceAndProjects:
      "Interned at Postman and Appsmith on developer tool UX; built open-source API testing plugins.",
    outsideWorkAndInterests:
      "I love design engineering, contributing to open-source developer tools, playing chess, and weekend filter-coffee walks in Bengaluru.",
    targetRolesAndSectors:
      "Founding Full-Stack or Product Engineer at DevTools & Infra or B2B SaaS startups in Bengaluru or Chennai.",
  },
  facts: [],
};
BITS_PROFILE.facts = extractFactsForProfile(
  BITS_PROFILE.resumeText,
  BITS_PROFILE.answers
).facts;

const NIT_FINTECH_PROFILE: UserProfile = {
  name: "Rohan Kulkarni",
  email: "rohan.kulkarni.demo@example.com",
  headline: "Backend & Systems Engineer · Fintech & Voice AI",
  resumeFileName: "Rohan_Kulkarni_NITK_Resume.pdf",
  resumeText: `Rohan Kulkarni
rohan.kulkarni.demo@example.com | Mumbai / Bengaluru
Education:
NIT Surathkal — B.Tech in Information Technology (2021 - 2025)
Experience:
SDE-1, Setu (2025 - Present) — Built Account Aggregator consent APIs and high-throughput UPI webhook pipelines in Go, Python, and PostgreSQL.
Projects:
Built a real-time WebRTC + Voice AI Hindi customer-support demo using FastAPI and Rust.`,
  answers: {
    hometownAndCampus: "From Pune, graduated from NIT Surathkal, working in Bengaluru.",
    pastExperienceAndProjects:
      "Built UPI & India Stack APIs at Setu using Go and PostgreSQL; hacked on Voice AI agents.",
    outsideWorkAndInterests:
      "Endurance cycling on weekends, hackathons, and building indie fintech utilities.",
    targetRolesAndSectors:
      "Full-Stack / Systems Engineer at early-stage Fintech or Voice AI startups in Bengaluru or Mumbai.",
  },
  facts: [],
};
NIT_FINTECH_PROFILE.facts = extractFactsForProfile(
  NIT_FINTECH_PROFILE.resumeText,
  NIT_FINTECH_PROFILE.answers
).facts;

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: "iitb-ai",
    label: "Aarav Mehta · IIT Bombay",
    subtitle: "Ex-Razorpay · AI & DevTools",
    profile: SAMPLE_DEMO_PROFILE,
  },
  {
    id: "bits-devtools",
    label: "Diya Iyer · BITS Pilani",
    subtitle: "Ex-Postman · Product & SaaS",
    profile: BITS_PROFILE,
  },
  {
    id: "nitk-fintech",
    label: "Rohan Kulkarni · NIT Surathkal",
    subtitle: "Ex-Setu · Fintech & Voice AI",
    profile: NIT_FINTECH_PROFILE,
  },
];
