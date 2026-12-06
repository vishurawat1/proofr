import { NextRequest } from "next/server";
import { verifyEmailAndDomain } from "@/lib/email-verifier";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      founderName?: string;
    };

    if (!body?.email) {
      return Response.json({ error: "email is required" }, { status: 400 });
    }

    const result = await verifyEmailAndDomain(body.email, body.founderName);
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Verification failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
