import { NextRequest } from "next/server";
import { INDIAN_FOUNDERS, INDIAN_STARTUPS } from "@/data/indian_startups";
import { getActiveSessionUser } from "@/lib/auth";
import {
  getActivities,
  getCustomEntries,
  logActivity,
  upsertOutreachRecord,
} from "@/lib/db";
import { generatePersonalizedEmail } from "@/lib/email-generator";
import { rankFoundersForUser } from "@/lib/matcher";
import type { EmailAngle, GeneratedEmail, UserProfile } from "@/types/waypoint";

export async function POST(request: NextRequest) {
  try {
    const user = await getActiveSessionUser();
    const body = (await request.json()) as {
      profile: UserProfile;
      founderIds: string[];
      angle?: EmailAngle;
      preferOllama?: boolean;
    };

    if (!body?.profile || !Array.isArray(body.founderIds) || body.founderIds.length === 0) {
      return Response.json(
        { error: "profile and founderIds are required" },
        { status: 400 }
      );
    }

    const custom = getCustomEntries(user.id);
    const allStartups = [...custom.startups, ...INDIAN_STARTUPS];
    const allFounders = [...custom.founders, ...INDIAN_FOUNDERS];

    const ranked = rankFoundersForUser(body.profile, allStartups, allFounders);
    const targetIds = body.founderIds.slice(0, 15);
    const drafts: Record<string, GeneratedEmail> = {};

    for (const fid of targetIds) {
      const match = ranked.find((m) => m.founder.id === fid);
      if (!match) continue;
      const draft = await generatePersonalizedEmail(
        body.profile,
        match,
        body.angle ?? "shared_connection",
        Boolean(body.preferOllama)
      );
      drafts[fid] = draft;

      upsertOutreachRecord(user.id, {
        id: `outreach-${fid}`,
        founderId: fid,
        founderName: match.founder.name,
        founderRole: match.founder.role,
        startupName: match.startup.name,
        startupSector: match.startup.sector,
        targetEmail: match.founder.email,
        subject: draft.subject,
        body: draft.body,
        topConnection: match.topConnection,
        status: "Drafted",
        notes: `Batch-generated (${draft.angle})`,
        angle: draft.angle,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    const count = Object.keys(drafts).length;
    logActivity(user.id, {
      type: "draft",
      title: `Batch-generated ${count} personalized emails`,
      detail: `Queued ${count} grounded founder drafts into Review & Outreach`,
    });

    return Response.json({
      count,
      drafts,
      activities: getActivities(user.id, 30),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Batch generation failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
