import crypto from "node:crypto";
import { cookies } from "next/headers";
import {
  DEMO_USER_ID,
  getUserByEmail,
  getUserById,
  insertUser,
  logActivity,
  saveUserProfile,
} from "@/lib/db";
import type { AuthUser, UserProfile } from "@/types/waypoint";

export const SESSION_COOKIE_NAME = "waypoint_session";
const EPHEMERAL_FALLBACK_SECRET = crypto
  .createHash("sha256")
  .update(`waypoint-local-${process.cwd()}`)
  .digest("hex");

function getSigningSecret(): string {
  return process.env.SESSION_SECRET || EPHEMERAL_FALLBACK_SECRET;
}

export function hashPassword(password: string, salt?: string): {
  hash: string;
  salt: string;
} {
  const actualSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, actualSalt, 120000, 32, "sha256")
    .toString("hex");
  return { hash, salt: actualSalt };
}

export function verifyPassword(
  password: string,
  expectedHash: string,
  salt: string
): boolean {
  const { hash } = hashPassword(password, salt);
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(expectedHash));
}

export function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid: userId,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 14, // 14 days
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  try {
    const [payload, sig] = token.split(".");
    if (!payload || !sig) return null;
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(payload)
      .digest("base64url");
    if (
      sig.length !== expectedSig.length ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
    ) {
      return null;
    }
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { uid?: string; exp?: number };
    if (!decoded.uid || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded.uid;
  } catch {
    return null;
  }
}

export async function getActiveSessionUser(): Promise<AuthUser> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const uid = verifySessionToken(token);
    if (uid) {
      const user = getUserById(uid);
      if (user) {
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          isDemo: user.isDemo,
          createdAt: user.createdAt,
        };
      }
    }
  }
  // Fallback seamlessly to the pre-seeded Demo Workspace so zero-setup visitors can explore
  const demo = getUserById(DEMO_USER_ID);
  if (demo) {
    return {
      id: demo.id,
      name: demo.name,
      email: demo.email,
      isDemo: true,
      createdAt: demo.createdAt,
    };
  }
  return {
    id: DEMO_USER_ID,
    name: "Aarav Mehta",
    email: "aarav.mehta.demo@waypoint.local",
    isDemo: true,
    createdAt: new Date().toISOString(),
  };
}

export function registerNewUser(params: {
  name: string;
  email: string;
  password: string;
}): AuthUser {
  const email = params.email.trim().toLowerCase();
  const existing = getUserByEmail(email);
  if (existing) {
    throw new Error("An account with this email already exists.");
  }

  const { hash, salt } = hashPassword(params.password);
  const now = new Date().toISOString();
  const id = `usr-${crypto.randomUUID()}`;

  insertUser({
    id,
    name: params.name.trim(),
    email,
    isDemo: false,
    passwordHash: hash,
    salt,
    createdAt: now,
  });

  const initialProfile: UserProfile = {
    name: params.name.trim(),
    email,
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
  saveUserProfile(id, initialProfile);
  logActivity(id, {
    type: "auth",
    title: "Workspace created",
    detail: `Signed up as ${params.name.trim()} (${email})`,
  });

  return {
    id,
    name: params.name.trim(),
    email,
    isDemo: false,
    createdAt: now,
  };
}
