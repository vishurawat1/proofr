import { NextRequest } from "next/server";
import { INDIAN_FOUNDERS, INDIAN_STARTUPS } from "@/data/indian_startups";
import { getActiveSessionUser } from "@/lib/auth";
import { getCustomEntries, logActivity } from "@/lib/db";
import { generatePersonalizedEmail } from "@/lib/email-generator";
import { rankFoundersForUser } from "@/lib/matcher";
import type { EmailAngle, UserProfile } from "@/types/waypoint";

export async function POST(request: NextRequest) {
  try {
    const user = await getActiveSessionUser();
    const body = (await request.json()) as {
      profile: UserProfile;
      founderId: string;
      angle?: EmailAngle;
      preferOllama?: boolean;
    };

    if (!body?.profile || !body?.founderId) {
      return Response.json(
        { error: "profile and founderId are required" },
        { status: 400 }
      );
    }

    const custom = getCustomEntries(user.id);
    const ranked = rankFoundersForUser(
      body.profile,
      [...custom.startups, ...INDIAN_STARTUPS],
      [...custom.founders, ...INDIAN_FOUNDERS]
    );
    const match = ranked.find((m) => m.founder.id === body.founderId);

    if (!match) {
      return Response.json({ error: "Founder not found" }, { status: 404 });
    }

    const draft = await generatePersonalizedEmail(
      body.profile,
      match,
      body.angle ?? "shared_connection",
      Boolean(body.preferOllama)
    );

    logActivity(user.id, {
      type: "draft",
      title: `Drafted email for ${match.founder.name}`,
      detail: `${match.startup.name} · Angle: ${draft.angle} (${draft.wordCount} words)`,
    });

    return Response.json({ draft, match });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate email";
    return Response.json({ error: message }, { status: 500 });
  }
}
