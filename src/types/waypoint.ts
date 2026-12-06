export type StartupSector =
  | "AI & Agents"
  | "DevTools & Infra"
  | "Fintech"
  | "B2B SaaS"
  | "Consumer & D2C"
  | "DeepTech & EV"
  | "Health & Bio";

export type StartupStage =
  | "Seed"
  | "Series A"
  | "Series B"
  | "Growth / Unicorn";

export type IndianHub =
  | "Bengaluru"
  | "Delhi NCR"
  | "Mumbai"
  | "Hyderabad"
  | "Pune"
  | "Chennai";

export type MxProvider =
  | "Google Workspace"
  | "Microsoft 365"
  | "Zoho Mail"
  | "Custom / Other"
  | "Unverified";

export interface Startup {
  id: string;
  name: string;
  domain: string;
  website: string;
  tagline: string;
  description: string;
  sector: StartupSector;
  stage: StartupStage;
  backing: string;
  hq: IndianHub;
  teamSize: string;
  techStack: string[];
  whyWorkHere: string;
  openRoles: string[];
  sourceNote: string;
  mxProvider: MxProvider;
  mxRecords: string[];
  hasSpf: boolean;
}

export interface EducationEntry {
  school: string;
  degree: string;
  years?: string;
  location?: string;
  notes?: string;
}

export interface ExperienceEntry {
  role: string;
  company: string;
  duration?: string;
  location?: string;
  summary?: string;
}

export type EmailConfidence =
  | "Public Source"
  | "MX Verified Pattern"
  | "Pattern Estimate";

export interface Founder {
  id: string;
  startupId: string;
  name: string;
  role: string;
  location: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  skills: string[];
  interests: string[];
  bio: string;
  email: string;
  emailPattern: string;
  emailConfidence: EmailConfidence;
  emailSourceNote: string;
}

export type FactSource = "resume" | "answers";

export type FactCategory =
  | "Education"
  | "Past Company"
  | "Skill"
  | "Project"
  | "Location"
  | "Interests"
  | "Domain"
  | "Target Role";

export interface ExtractedFact {
  id: string;
  source: FactSource;
  category: FactCategory;
  label: string;
  value: string;
  tokens: string[];
}

export interface UserAnswers {
  hometownAndCampus: string;
  pastExperienceAndProjects: string;
  outsideWorkAndInterests: string;
  targetRolesAndSectors: string;
}

export interface UserProfile {
  name: string;
  email: string;
  headline: string;
  resumeFileName: string;
  resumeText: string;
  answers: UserAnswers;
  facts: ExtractedFact[];
}

export type MatchDimension =
  | "Education"
  | "Past Company"
  | "Domain & Thesis"
  | "Tech Stack"
  | "City / Hub"
  | "Builder & Interests";

export interface SharedHook {
  dimension: MatchDimension;
  label: string;
  detail: string;
  weight: number;
}

export interface RankedFounderMatch {
  rank: number;
  founder: Founder;
  startup: Startup;
  score: number;
  topConnection: string;
  extraConnectionCount: number;
  hooks: SharedHook[];
  relevanceSummary: string;
}

export type EmailAngle =
  | "shared_connection"
  | "product_builder"
  | "founding_engineer";

export interface GroundingClaim {
  claim: string;
  evidence: string;
}

export interface FollowUpStep {
  dayOffset: number;
  label: string;
  subject: string;
  body: string;
}

export interface GeneratedEmail {
  founderId: string;
  subject: string;
  body: string;
  highlightedPhrase: string;
  angle: EmailAngle;
  engine: "deterministic-grounded" | "ollama-local";
  modelName: string;
  wordCount: number;
  groundingAudit: GroundingClaim[];
  proofOfWorkNote?: string;
  followUps?: FollowUpStep[];
}

export type OutreachStatus =
  | "Drafted"
  | "Reviewed"
  | "Test Sent"
  | "Replied"
  | "Coffee Chat"
  | "Archived";

export interface OutreachRecord {
  id: string;
  founderId: string;
  founderName: string;
  founderRole: string;
  startupName: string;
  startupSector: StartupSector;
  targetEmail: string;
  testRecipientEmail?: string;
  subject: string;
  body: string;
  topConnection: string;
  status: OutreachStatus;
  notes: string;
  previewUrl?: string;
  followUpDue?: string;
  angle?: EmailAngle;
  updatedAt: string;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  isDemo: boolean;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  type: "resume" | "match" | "draft" | "verify" | "send" | "outreach" | "database" | "auth";
  title: string;
  detail: string;
  createdAt: string;
}

export interface WorkspacePayload {
  user: AuthUser;
  profile: UserProfile;
  outreachRecords: OutreachRecord[];
  bookmarks: string[];
  customStartups: Startup[];
  customFounders: Founder[];
  activities: ActivityEvent[];
  dbEngine: "sqlite" | "json-fallback";
}

export interface EmailVerificationResult {
  email: string;
  domain: string;
  syntaxValid: boolean;
  isRoleAccount: boolean;
  isDisposable: boolean;
  mxValid: boolean;
  mxProvider: MxProvider;
  mxRecords: Array<{ exchange: string; priority: number }>;
  hasSpf: boolean;
  hasDmarc: boolean;
  candidates: Array<{
    address: string;
    pattern: string;
    likelihood: "Primary" | "Secondary" | "Fallback";
  }>;
  verdict: "Deliverable (MX Verified)" | "Risky / Unverified MX" | "Invalid Syntax";
  checkedAt: string;
}
