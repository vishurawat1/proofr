import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { getUserByEmail, logActivity } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    const user = getUserByEmail(email);
    if (!user || user.isDemo || !verifyPassword(password, user.passwordHash, user.salt)) {
      return Response.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken(user.id);
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
      secure: process.env.NODE_ENV === "production",
    });

    logActivity(user.id, {
      type: "auth",
      title: "Signed in",
      detail: `Authenticated session for ${user.email}`,
    });

    return Response.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isDemo: user.isDemo,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return Response.json({ error: message }, { status: 400 });
  }
}
