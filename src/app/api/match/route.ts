import { NextRequest } from "next/server";
import { INDIAN_FOUNDERS, INDIAN_STARTUPS } from "@/data/indian_startups";
import { getActiveSessionUser } from "@/lib/auth";
import { getCustomEntries } from "@/lib/db";
import { rankFoundersForUser } from "@/lib/matcher";
import { extractFactsForProfile } from "@/lib/resume-parser";
import type { UserProfile } from "@/types/waypoint";

export async function POST(request: NextRequest) {
  try {
    const user = await getActiveSessionUser();
    const body = (await request.json()) as { profile: UserProfile };
    if (!body?.profile) {
      return Response.json({ error: "Missing profile payload" }, { status: 400 });
    }

    const profile: UserProfile = {
      ...body.profile,
      facts:
        body.profile.facts?.length > 0
          ? body.profile.facts
          : extractFactsForProfile(body.profile.resumeText || "", body.profile.answers).facts,
    };

    const custom = getCustomEntries(user.id);
    const allStartups = [...custom.startups, ...INDIAN_STARTUPS];
    const allFounders = [...custom.founders, ...INDIAN_FOUNDERS];

    const matches = rankFoundersForUser(profile, allStartups, allFounders);
    return Response.json({
      totalFounders: matches.length,
      totalStartups: allStartups.length,
      facts: profile.facts,
      matches,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Matching failed";
    return Response.json({ error: message }, { status: 400 });
  }
}
