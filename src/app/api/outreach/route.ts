import { NextRequest } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import {
  getActivities,
  getOutreachRecords,
  logActivity,
  upsertOutreachRecord,
} from "@/lib/db";
import type { OutreachRecord, OutreachStatus } from "@/types/waypoint";

export async function GET() {
  const user = await getActiveSessionUser();
  const records = getOutreachRecords(user.id);
  return Response.json({ records });
}

export async function POST(request: NextRequest) {
  try {
    const user = await getActiveSessionUser();
    const body = (await request.json()) as { record: OutreachRecord };
    if (!body?.record?.founderId) {
      return Response.json({ error: "record with founderId required" }, { status: 400 });
    }

    const records = upsertOutreachRecord(user.id, body.record);
    logActivity(user.id, {
      type: "outreach",
      title: `Saved outreach (${body.record.status})`,
      detail: `${body.record.founderName} @ ${body.record.startupName}`,
    });

    return Response.json({
      record: records.find((r) => r.founderId === body.record.founderId),
      records,
      activities: getActivities(user.id, 30),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save outreach";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getActiveSessionUser();
    const body = (await request.json()) as {
      founderId: string;
      status?: OutreachStatus;
      notes?: string;
      followUpDue?: string;
    };
    if (!body?.founderId) {
      return Response.json({ error: "founderId required" }, { status: 400 });
    }

    const existing = getOutreachRecords(user.id);
    const target = existing.find((r) => r.founderId === body.founderId);
    if (!target) {
      return Response.json({ error: "Record not found" }, { status: 404 });
    }

    const updated: OutreachRecord = {
      ...target,
      status: body.status ?? target.status,
      notes: body.notes ?? target.notes,
      followUpDue: body.followUpDue ?? target.followUpDue,
      updatedAt: new Date().toISOString(),
    };

    const records = upsertOutreachRecord(user.id, updated);
    if (body.status) {
      logActivity(user.id, {
        type: "outreach",
        title: `Moved to ${body.status}`,
        detail: `${target.founderName} (${target.startupName})`,
      });
    }

    return Response.json({
      record: updated,
      records,
      activities: getActivities(user.id, 30),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update outreach";
    return Response.json({ error: message }, { status: 500 });
  }
}
