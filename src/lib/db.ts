import fs from "node:fs";
import path from "node:path";
import { SAMPLE_DEMO_PROFILE } from "@/lib/resume-parser";
import type {
  ActivityEvent,
  AuthUser,
  Founder,
  OutreachRecord,
  Startup,
  UserProfile,
} from "@/types/waypoint";

export interface StoredUserRow extends AuthUser {
  passwordHash: string;
  salt: string;
}

interface SqliteStatement {
  run: (...args: unknown[]) => unknown;
  get: (...args: unknown[]) => Record<string, unknown> | undefined;
  all: (...args: unknown[]) => Array<Record<string, unknown>>;
}

interface SqliteDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
}

interface JsonStoreShape {
  users: StoredUserRow[];
  profiles: Record<string, UserProfile>;
  outreach: Record<string, OutreachRecord[]>;
  bookmarks: Record<string, string[]>;
  customStartups: Record<string, Startup[]>;
  customFounders: Record<string, Founder[]>;
  activities: Record<string, ActivityEvent[]>;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "waypoint.db");
const JSON_FALLBACK_PATH = path.join(DATA_DIR, "waypoint_fallback.json");

export const DEMO_USER_ID = "demo-aarav-mehta";

let sqliteDb: SqliteDatabase | null = null;
let initialized = false;
let engineMode: "sqlite" | "json-fallback" = "json-fallback";

const memoryFallback: JsonStoreShape = {
  users: [],
  profiles: {},
  outreach: {},
  bookmarks: {},
  customStartups: {},
  customFounders: {},
  activities: {},
};

function loadJsonFallback(): JsonStoreShape {
  try {
    if (fs.existsSync(JSON_FALLBACK_PATH)) {
      const raw = fs.readFileSync(JSON_FALLBACK_PATH, "utf8");
      return JSON.parse(raw) as JsonStoreShape;
    }
  } catch {
    // ignore read errors
  }
  return memoryFallback;
}

function saveJsonFallback(data: JsonStoreShape) {
  Object.assign(memoryFallback, data);
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(JSON_FALLBACK_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // read-only filesystem fallback stays in memory
  }
}

function seedDemoData() {
  const existing = getUserById(DEMO_USER_ID);
  if (existing) return;

  const now = new Date().toISOString();
  insertUser({
    id: DEMO_USER_ID,
    name: "Aarav Mehta",
    email: "aarav.mehta.demo@waypoint.local",
    isDemo: true,
    createdAt: now,
    passwordHash: "demo-account-no-password-required",
    salt: "demo-salt",
  });

  saveUserProfile(DEMO_USER_ID, SAMPLE_DEMO_PROFILE);

  saveBookmarks(DEMO_USER_ID, ["karan-vaidya", "pratyush-kumar", "harshil-mathur"]);

  const seedOutreach: OutreachRecord[] = [
    {
      id: "outreach-karan-vaidya",
      founderId: "karan-vaidya",
      founderName: "Karan Vaidya",
      founderRole: "Co-founder",
      startupName: "Composio",
      startupSector: "DevTools & Infra",
      targetEmail: "karan@composio.dev",
      testRecipientEmail: "aarav.mehta.demo@example.com",
      subject: "IIT Bombay | Founding Full-Stack Engineer interested in Composio",
      body: "Hi Karan,\n\nI'm Aarav Mehta (IIT Bombay), and I'm reaching out because I'd love to contribute as a Full-Stack Product Engineer at Composio.\n\nI noticed we share the IIT Bombay connection — I'm currently from IIT Bombay and have been following how you scaled Composio.\n\nPreviously I worked at Razorpay and shipped end-to-end products with TypeScript, Next.js, React.\n\nWould you be open to a quick 15-minute chat this week?\n\nBest,\nAarav",
      topConnection: "IIT Bombay",
      status: "Test Sent",
      notes: "Sample seeded demo record — safe test send completed",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "outreach-pratyush-kumar",
      founderId: "pratyush-kumar",
      founderName: "Dr. Pratyush Kumar",
      founderRole: "Co-founder",
      startupName: "Sarvam AI",
      startupSector: "AI & Agents",
      targetEmail: "pratyush@sarvam.ai",
      subject: "IIT Bombay | Founding Full-Stack Engineer interested in Sarvam AI",
      body: "Hi Pratyush,\n\nI'm Aarav Mehta (IIT Bombay), and I'd love to contribute as a Founding Full-Stack Engineer at Sarvam AI.\n\nI noticed we share the IIT Bombay connection and have been following your work from AI4Bharat to Sarvam AI.\n\nBest,\nAarav",
      topConnection: "IIT Bombay",
      status: "Reviewed",
      notes: "Ready for safe test send to personal inbox",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "outreach-harshil-mathur",
      founderId: "harshil-mathur",
      founderName: "Harshil Mathur",
      founderRole: "Co-founder & CEO",
      startupName: "Razorpay",
      startupSector: "Fintech",
      targetEmail: "harshil@razorpay.com",
      subject: "Ex-Razorpay | Full-Stack Engineer following up",
      body: "Hi Harshil,\n\nComing from Razorpay (Summer 2025 intern), I loved building merchant onboarding flows and wanted to connect.\n\nBest,\nAarav",
      topConnection: "Ex-Razorpay",
      status: "Drafted",
      notes: "Drafted from Razorpay internship overlap",
      createdAt: now,
      updatedAt: now,
    },
  ];
  for (const rec of seedOutreach) {
    upsertOutreachRecord(DEMO_USER_ID, rec);
  }

  logActivity(DEMO_USER_ID, {
    type: "auth",
    title: "Initialized Demo Workspace",
    detail: "Loaded IIT Bombay CS sample CV & 35 live-MX-verified Indian startups.",
  });
}

function ensureInit() {
  if (initialized) return;
  initialized = true;

  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const getBuiltin = (process as unknown as {
      getBuiltinModule?: (id: string) => unknown;
    }).getBuiltinModule;
    const mod = getBuiltin?.("node:sqlite") as
      | { DatabaseSync: new (filename: string) => SqliteDatabase }
      | undefined;
    if (!mod?.DatabaseSync) {
      throw new Error("node:sqlite unavailable");
    }
    const db = new mod.DatabaseSync(DB_PATH);
    db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        is_demo INTEGER NOT NULL DEFAULT 0,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS profiles (
        user_id TEXT PRIMARY KEY,
        profile_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS outreach_records (
        id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        founder_id TEXT NOT NULL,
        record_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (user_id, founder_id)
      );
      CREATE TABLE IF NOT EXISTS bookmarks (
        user_id TEXT NOT NULL,
        founder_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (user_id, founder_id)
      );
      CREATE TABLE IF NOT EXISTS custom_entries (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        startup_json TEXT NOT NULL,
        founder_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS activity_events (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        detail TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
    sqliteDb = db;
    engineMode = "sqlite";
  } catch {
    sqliteDb = null;
    engineMode = "json-fallback";
    loadJsonFallback();
  }

  seedDemoData();
}

export function getDbEngineMode(): "sqlite" | "json-fallback" {
  ensureInit();
  return engineMode;
}

export function getUserById(id: string): StoredUserRow | null {
  ensureInit();
  if (sqliteDb) {
    const row = sqliteDb
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id);
    if (!row) return null;
    return {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      isDemo: Boolean(row.is_demo),
      passwordHash: String(row.password_hash),
      salt: String(row.salt),
      createdAt: String(row.created_at),
    };
  }
  const store = loadJsonFallback();
  return store.users.find((u) => u.id === id) ?? null;
}

export function getUserByEmail(email: string): StoredUserRow | null {
  ensureInit();
  const normalized = email.trim().toLowerCase();
  if (sqliteDb) {
    const row = sqliteDb
      .prepare("SELECT * FROM users WHERE lower(email) = ?")
      .get(normalized);
    if (!row) return null;
    return {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      isDemo: Boolean(row.is_demo),
      passwordHash: String(row.password_hash),
      salt: String(row.salt),
      createdAt: String(row.created_at),
    };
  }
  const store = loadJsonFallback();
  return store.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export function insertUser(user: StoredUserRow): void {
  ensureInit();
  if (sqliteDb) {
    sqliteDb
      .prepare(
        `INSERT OR REPLACE INTO users (id, name, email, is_demo, password_hash, salt, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user.id,
        user.name,
        user.email.toLowerCase(),
        user.isDemo ? 1 : 0,
        user.passwordHash,
        user.salt,
        user.createdAt
      );
    return;
  }
  const store = loadJsonFallback();
  store.users = [
    ...store.users.filter((u) => u.id !== user.id),
    { ...user, email: user.email.toLowerCase() },
  ];
  saveJsonFallback(store);
}

export function getUserProfile(userId: string): UserProfile | null {
  ensureInit();
  if (sqliteDb) {
    const row = sqliteDb
      .prepare("SELECT profile_json FROM profiles WHERE user_id = ?")
      .get(userId);
    if (!row) return null;
    return JSON.parse(String(row.profile_json)) as UserProfile;
  }
  const store = loadJsonFallback();
  return store.profiles[userId] ?? null;
}

export function saveUserProfile(userId: string, profile: UserProfile): void {
  ensureInit();
  const now = new Date().toISOString();
  if (sqliteDb) {
    sqliteDb
      .prepare(
        `INSERT OR REPLACE INTO profiles (user_id, profile_json, updated_at) VALUES (?, ?, ?)`
      )
      .run(userId, JSON.stringify(profile), now);
    return;
  }
  const store = loadJsonFallback();
  store.profiles[userId] = profile;
  saveJsonFallback(store);
}

export function getOutreachRecords(userId: string): OutreachRecord[] {
  ensureInit();
  if (sqliteDb) {
    const rows = sqliteDb
      .prepare(
        "SELECT record_json FROM outreach_records WHERE user_id = ? ORDER BY updated_at DESC"
      )
      .all(userId);
    return rows.map((r) => JSON.parse(String(r.record_json)) as OutreachRecord);
  }
  const store = loadJsonFallback();
  return store.outreach[userId] ?? [];
}

export function upsertOutreachRecord(
  userId: string,
  record: OutreachRecord
): OutreachRecord[] {
  ensureInit();
  const now = new Date().toISOString();
  const normalized: OutreachRecord = {
    ...record,
    id: record.id || `outreach-${record.founderId}`,
    updatedAt: now,
    createdAt: record.createdAt || now,
  };

  if (sqliteDb) {
    sqliteDb
      .prepare(
        `INSERT OR REPLACE INTO outreach_records (id, user_id, founder_id, record_json, updated_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        normalized.id,
        userId,
        normalized.founderId,
        JSON.stringify(normalized),
        now
      );
    return getOutreachRecords(userId);
  }

  const store = loadJsonFallback();
  const list = store.outreach[userId] ?? [];
  const idx = list.findIndex((r) => r.founderId === normalized.founderId);
  if (idx >= 0) list[idx] = normalized;
  else list.unshift(normalized);
  store.outreach[userId] = list;
  saveJsonFallback(store);
  return list;
}

export function getBookmarks(userId: string): string[] {
  ensureInit();
  if (sqliteDb) {
    const rows = sqliteDb
      .prepare("SELECT founder_id FROM bookmarks WHERE user_id = ?")
      .all(userId);
    return rows.map((r) => String(r.founder_id));
  }
  const store = loadJsonFallback();
  return store.bookmarks[userId] ?? [];
}

export function saveBookmarks(userId: string, founderIds: string[]): void {
  ensureInit();
  const now = new Date().toISOString();
  if (sqliteDb) {
    sqliteDb.prepare("DELETE FROM bookmarks WHERE user_id = ?").run(userId);
    const stmt = sqliteDb.prepare(
      "INSERT OR IGNORE INTO bookmarks (user_id, founder_id, created_at) VALUES (?, ?, ?)"
    );
    for (const fid of founderIds) {
      stmt.run(userId, fid, now);
    }
    return;
  }
  const store = loadJsonFallback();
  store.bookmarks[userId] = founderIds;
  saveJsonFallback(store);
}

export function toggleBookmark(userId: string, founderId: string): string[] {
  const current = getBookmarks(userId);
  const exists = current.includes(founderId);
  const next = exists
    ? current.filter((id) => id !== founderId)
    : [...current, founderId];
  saveBookmarks(userId, next);
  return next;
}

export function getCustomEntries(userId: string): {
  startups: Startup[];
  founders: Founder[];
} {
  ensureInit();
  if (sqliteDb) {
    const rows = sqliteDb
      .prepare(
        "SELECT startup_json, founder_json FROM custom_entries WHERE user_id = ? ORDER BY created_at DESC"
      )
      .all(userId);
    return {
      startups: rows.map((r) => JSON.parse(String(r.startup_json)) as Startup),
      founders: rows.map((r) => JSON.parse(String(r.founder_json)) as Founder),
    };
  }
  const store = loadJsonFallback();
  return {
    startups: store.customStartups[userId] ?? [],
    founders: store.customFounders[userId] ?? [],
  };
}

export function addCustomEntry(
  userId: string,
  startup: Startup,
  founder: Founder
): { startups: Startup[]; founders: Founder[] } {
  ensureInit();
  const now = new Date().toISOString();
  if (sqliteDb) {
    sqliteDb
      .prepare(
        `INSERT OR REPLACE INTO custom_entries (id, user_id, startup_json, founder_json, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        startup.id,
        userId,
        JSON.stringify(startup),
        JSON.stringify(founder),
        now
      );
    return getCustomEntries(userId);
  }
  const store = loadJsonFallback();
  store.customStartups[userId] = [startup, ...(store.customStartups[userId] ?? [])];
  store.customFounders[userId] = [founder, ...(store.customFounders[userId] ?? [])];
  saveJsonFallback(store);
  return {
    startups: store.customStartups[userId],
    founders: store.customFounders[userId],
  };
}

export function getActivities(userId: string, limit = 25): ActivityEvent[] {
  ensureInit();
  if (sqliteDb) {
    const rows = sqliteDb
      .prepare(
        "SELECT * FROM activity_events WHERE user_id = ? ORDER BY created_at DESC LIMIT ?"
      )
      .all(userId, limit);
    return rows.map((r) => ({
      id: String(r.id),
      type: String(r.type) as ActivityEvent["type"],
      title: String(r.title),
      detail: String(r.detail),
      createdAt: String(r.created_at),
    }));
  }
  const store = loadJsonFallback();
  return (store.activities[userId] ?? []).slice(0, limit);
}

export function logActivity(
  userId: string,
  event: Omit<ActivityEvent, "id" | "createdAt">
): ActivityEvent {
  ensureInit();
  const entry: ActivityEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: event.type,
    title: event.title,
    detail: event.detail,
    createdAt: new Date().toISOString(),
  };

  if (sqliteDb) {
    sqliteDb
      .prepare(
        `INSERT INTO activity_events (id, user_id, type, title, detail, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        entry.id,
        userId,
        entry.type,
        entry.title,
        entry.detail,
        entry.createdAt
      );
    return entry;
  }

  const store = loadJsonFallback();
  const list = store.activities[userId] ?? [];
  store.activities[userId] = [entry, ...list].slice(0, 50);
  saveJsonFallback(store);
  return entry;
}
