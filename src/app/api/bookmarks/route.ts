import { NextRequest } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import { logActivity, toggleBookmark } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const user = await getActiveSessionUser();
    const body = (await request.json()) as {
      founderId?: string;
      founderName?: string;
    };
    if (!body?.founderId) {
      return Response.json({ error: "founderId required" }, { status: 400 });
    }

    const bookmarks = toggleBookmark(user.id, body.founderId);
    const saved = bookmarks.includes(body.founderId);
    logActivity(user.id, {
      type: "match",
      title: saved ? "Shortlisted founder" : "Removed from shortlist",
      detail: body.founderName || body.founderId,
    });

    return Response.json({ bookmarks, saved });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to toggle bookmark";
    return Response.json({ error: message }, { status: 500 });
  }
}
