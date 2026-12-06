import { cookies } from "next/headers";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { DEMO_USER_ID, getUserById, logActivity } from "@/lib/db";

export async function POST() {
  const demo = getUserById(DEMO_USER_ID);
  const uid = demo?.id ?? DEMO_USER_ID;
  const token = createSessionToken(uid);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
    secure: process.env.NODE_ENV === "production",
  });

  logActivity(uid, {
    type: "auth",
    title: "Entered Demo Workspace",
    detail: "Active session as Aarav Mehta (IIT Bombay CS)",
  });

  return Response.json({
    user: demo
      ? {
          id: demo.id,
          name: demo.name,
          email: demo.email,
          isDemo: true,
          createdAt: demo.createdAt,
        }
      : {
          id: DEMO_USER_ID,
          name: "Aarav Mehta",
          email: "aarav.mehta.demo@waypoint.local",
          isDemo: true,
          createdAt: new Date().toISOString(),
        },
  });
}
