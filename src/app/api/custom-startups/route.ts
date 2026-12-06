import { NextRequest } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import { addCustomEntry, getActivities, logActivity } from "@/lib/db";
import { verifyEmailAndDomain } from "@/lib/email-verifier";
import type {
  Founder,
  IndianHub,
  Startup,
  StartupSector,
  StartupStage,
} from "@/types/waypoint";

export async function POST(request: NextRequest) {
  try {
    const user = await getActiveSessionUser();
    const body = (await request.json()) as {
      startupName: string;
      domain: string;
      tagline: string;
      sector: StartupSector;
      stage: StartupStage;
      hq: IndianHub;
      techStack: string[];
      whyWorkHere: string;
      founderName: string;
      founderRole: string;
      founderSchool: string;
      founderPastCompany: string;
      founderEmail?: string;
    };

    if (!body.startupName || !body.domain || !body.founderName) {
      return Response.json(
        { error: "startupName, domain, and founderName are required" },
        { status: 400 }
      );
    }

    const cleanDomain = body.domain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0];

    const first = body.founderName.trim().toLowerCase().split(/\s+/)[0] || "founder";
    const candidateEmail = (body.founderEmail || `${first}@${cleanDomain}`).trim().toLowerCase();

    const dnsCheck = await verifyEmailAndDomain(candidateEmail, body.founderName);

    const slug = `${body.startupName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
    const startup: Startup = {
      id: slug,
      name: body.startupName.trim(),
      domain: cleanDomain,
      website: `https://${cleanDomain}`,
      tagline: body.tagline?.trim() || `${body.sector} startup in ${body.hq}`,
      description:
        body.tagline?.trim() ||
        `${body.startupName.trim()} is building in ${body.sector} out of ${body.hq}.`,
      sector: body.sector || "AI & Agents",
      stage: body.stage || "Seed",
      backing: "User-Curated Target",
      hq: body.hq || "Bengaluru",
      teamSize: "10-50",
      techStack:
        body.techStack?.length > 0 ? body.techStack : ["TypeScript", "Next.js", "Python"],
      whyWorkHere:
        body.whyWorkHere?.trim() ||
        "Added manually to your personal Indian startup target pool.",
      openRoles: ["Founding Full-Stack Engineer"],
      sourceNote: "Added by user with live DNS MX check",
      mxProvider: dnsCheck.mxProvider,
      mxRecords: dnsCheck.mxRecords.map((m) => m.exchange),
      hasSpf: dnsCheck.hasSpf,
    };

    const parts = body.founderName.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("");

    const founder: Founder = {
      id: `custom-${slug}`,
      startupId: startup.id,
      name: body.founderName.trim(),
      role: body.founderRole?.trim() || "Co-founder",
      location: `${startup.hq}, India`,
      initials: initials || "FN",
      avatarBg: "#DBEAFE",
      avatarText: "#1E40AF",
      education: body.founderSchool?.trim()
        ? [{ school: body.founderSchool.trim(), degree: "Alumni" }]
        : [],
      experience: [
        {
          role: body.founderRole?.trim() || "Co-founder",
          company: startup.name,
          duration: "Present",
          location: startup.hq,
        },
        ...(body.founderPastCompany?.trim()
          ? [{ role: "Previously", company: body.founderPastCompany.trim() }]
          : []),
      ],
      skills: startup.techStack,
      interests: [startup.sector, "Startups"],
      bio: `${body.founderRole?.trim() || "Co-founder"} at ${startup.name}${
        body.founderSchool ? ` (${body.founderSchool})` : ""
      }.`,
      email: candidateEmail,
      emailPattern: "{first}@{domain}",
      emailConfidence: dnsCheck.mxValid ? "MX Verified Pattern" : "Pattern Estimate",
      emailSourceNote: `Live DNS MX check: ${dnsCheck.verdict} (${dnsCheck.mxProvider})`,
    };

    const updated = addCustomEntry(user.id, startup, founder);
    logActivity(user.id, {
      type: "database",
      title: `Added ${startup.name} (${founder.name})`,
      detail: `Domain ${cleanDomain} · ${dnsCheck.verdict} (${dnsCheck.mxProvider})`,
    });

    return Response.json({
      startup,
      founder,
      customStartups: updated.startups,
      customFounders: updated.founders,
      activities: getActivities(user.id, 30),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add startup";
    return Response.json({ error: message }, { status: 500 });
  }
}
