import { NextRequest } from "next/server";
import { extractText } from "unpdf";
import { extractFactsForProfile } from "@/lib/resume-parser";
import type { UserAnswers } from "@/types/waypoint";

const EMPTY_ANSWERS: UserAnswers = {
  hometownAndCampus: "",
  pastExperienceAndProjects: "",
  outsideWorkAndInterests: "",
  targetRolesAndSectors: "",
};

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let resumeText = "";
    let resumeFileName = "";
    let answers: UserAnswers = { ...EMPTY_ANSWERS };

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const rawText = formData.get("resumeText");
      const rawAnswers = formData.get("answers");

      if (typeof rawAnswers === "string" && rawAnswers.trim()) {
        try {
          answers = { ...EMPTY_ANSWERS, ...JSON.parse(rawAnswers) };
        } catch {
          // ignore malformed answers JSON
        }
      }

      if (file instanceof File) {
        resumeFileName = file.name;
        const arrayBuf = await file.arrayBuffer();
        const lowerName = file.name.toLowerCase();

        if (lowerName.endsWith(".pdf")) {
          const { text } = await extractText(new Uint8Array(arrayBuf), {
            mergePages: true,
          });
          resumeText = text.trim();
        } else {
          resumeText = new TextDecoder().decode(arrayBuf).trim();
        }
      } else if (typeof rawText === "string") {
        resumeText = rawText.trim();
      }
    } else {
      const body = (await request.json()) as {
        resumeText?: string;
        resumeFileName?: string;
        answers?: Partial<UserAnswers>;
      };
      resumeText = (body.resumeText ?? "").trim();
      resumeFileName = body.resumeFileName ?? "";
      answers = { ...EMPTY_ANSWERS, ...(body.answers ?? {}) };
    }

    const extracted = extractFactsForProfile(resumeText, answers);

    return Response.json({
      resumeFileName,
      resumeText,
      ...extracted,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to parse resume";
    return Response.json({ error: message }, { status: 400 });
  }
}
