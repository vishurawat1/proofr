import { NextRequest } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import {
  getActivities,
  getBookmarks,
  getCustomEntries,
  getDbEngineMode,
  getOutreachRecords,
  getUserProfile,
  logActivity,
  saveUserProfile,
} from "@/lib/db";
import { SAMPLE_DEMO_PROFILE } from "@/lib/resume-parser";
import type { UserProfile, WorkspacePayload } from "@/types/waypoint";

export async function GET() {
  const user = await getActiveSessionUser();
  const profile =
    getUserProfile(user.id) ??
    (user.isDemo
      ? SAMPLE_DEMO_PROFILE
      : {
          name: user.name,
          email: user.email,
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
        });

  const outreachRecords = getOutreachRecords(user.id);
  const bookmarks = getBookmarks(user.id);
  const custom = getCustomEntries(user.id);
  const activities = getActivities(user.id, 30);

  const payload: WorkspacePayload = {
    user,
    profile,
    outreachRecords,
    bookmarks,
    customStartups: custom.startups,
    customFounders: custom.founders,
    activities,
    dbEngine: getDbEngineMode(),
  };

  return Response.json(payload);
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getActiveSessionUser();
    const body = (await request.json()) as {
      profile: UserProfile;
      logTitle?: string;
    };
    if (!body?.profile) {
      return Response.json({ error: "profile is required" }, { status: 400 });
    }

    saveUserProfile(user.id, body.profile);
    if (body.logTitle) {
      logActivity(user.id, {
        type: "resume",
        title: body.logTitle,
        detail: `${body.profile.facts.length} structured facts synced to workspace`,
      });
    }

    return Response.json({
      ok: true,
      activities: getActivities(user.id, 30),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save workspace";
    return Response.json({ error: message }, { status: 500 });
  }
}
