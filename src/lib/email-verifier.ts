import dns from "node:dns/promises";
import type { EmailVerificationResult, MxProvider } from "@/types/waypoint";

const ROLE_PREFIXES = new Set([
  "info",
  "hello",
  "support",
  "careers",
  "jobs",
  "sales",
  "contact",
  "team",
  "admin",
  "founders",
  "hi",
]);

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "temp-mail.org",
  "10minutemail.com",
  "yopmail.com",
]);

function classifyMxProvider(exchanges: string[]): MxProvider {
  const joined = exchanges.join(" ").toLowerCase();
  if (
    joined.includes("google") ||
    joined.includes("aspmx") ||
    joined.includes("smtp.google")
  ) {
    return "Google Workspace";
  }
  if (joined.includes("outlook.com") || joined.includes("protection.outlook")) {
    return "Microsoft 365";
  }
  if (joined.includes("zoho")) {
    return "Zoho Mail";
  }
  if (exchanges.length > 0) return "Custom / Other";
  return "Unverified";
}

export function generateCandidateEmails(
  founderName: string,
  domain: string
): Array<{
  address: string;
  pattern: string;
  likelihood: "Primary" | "Secondary" | "Fallback";
}> {
  const cleaned = founderName
    .replace(/^Dr\.\s+/i, "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const first = parts[0] ?? "founder";
  const last = parts[parts.length - 1] ?? "";
  const f = first[0] ?? "";

  const candidates: Array<{
    address: string;
    pattern: string;
    likelihood: "Primary" | "Secondary" | "Fallback";
  }> = [
    {
      address: `${first}@${domain}`,
      pattern: "{first}@{domain}",
      likelihood: "Primary",
    },
  ];

  if (last && last !== first) {
    candidates.push(
      {
        address: `${first}.${last}@${domain}`,
        pattern: "{first}.{last}@{domain}",
        likelihood: "Secondary",
      },
      {
        address: `${f}${last}@${domain}`,
        pattern: "{f}{last}@{domain}",
        likelihood: "Fallback",
      },
      {
        address: `${first}${last[0]}@${domain}`,
        pattern: "{first}{l}@{domain}",
        likelihood: "Fallback",
      }
    );
  }

  return candidates;
}

export async function verifyEmailAndDomain(
  rawEmail: string,
  founderName?: string
): Promise<EmailVerificationResult> {
  const email = rawEmail.trim().toLowerCase();
  const syntaxValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const [localPart = "", domain = ""] = email.split("@");

  const isRoleAccount = ROLE_PREFIXES.has(localPart);
  const isDisposable = DISPOSABLE_DOMAINS.has(domain);

  let mxRecords: Array<{ exchange: string; priority: number }> = [];
  let hasSpf = false;
  let hasDmarc = false;

  if (syntaxValid && domain) {
    try {
      const mx = await dns.resolveMx(domain);
      mxRecords = mx
        .sort((a, b) => a.priority - b.priority)
        .map((r) => ({ exchange: r.exchange.toLowerCase(), priority: r.priority }));
    } catch {
      mxRecords = [];
    }

    try {
      const txt = await dns.resolveTxt(domain);
      hasSpf = txt.some((parts) =>
        parts.join("").toLowerCase().includes("v=spf1")
      );
    } catch {
      hasSpf = false;
    }

    try {
      const dmarcTxt = await dns.resolveTxt(`_dmarc.${domain}`);
      hasDmarc = dmarcTxt.some((parts) =>
        parts.join("").toLowerCase().includes("v=dmarc1")
      );
    } catch {
      hasDmarc = false;
    }
  }

  const mxValid = mxRecords.length > 0;
  const mxProvider = classifyMxProvider(mxRecords.map((m) => m.exchange));
  const candidates = domain
    ? generateCandidateEmails(founderName || localPart, domain)
    : [];

  let verdict: EmailVerificationResult["verdict"] = "Risky / Unverified MX";
  if (!syntaxValid || isDisposable) {
    verdict = "Invalid Syntax";
  } else if (mxValid) {
    verdict = "Deliverable (MX Verified)";
  }

  return {
    email,
    domain,
    syntaxValid,
    isRoleAccount,
    isDisposable,
    mxValid,
    mxProvider,
    mxRecords: mxRecords.slice(0, 4),
    hasSpf,
    hasDmarc,
    candidates,
    verdict,
    checkedAt: new Date().toISOString(),
  };
}
