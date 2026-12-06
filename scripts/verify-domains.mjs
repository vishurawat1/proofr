import dns from "node:dns/promises";
import fs from "node:fs";
import path from "node:path";

const filePath = path.resolve("src/data/indian_startups.ts");
const source = fs.readFileSync(filePath, "utf8");
const domains = [...source.matchAll(/domain:\s*"([^"]+)"/g)].map((m) => m[1]);

function classifyProvider(exchanges) {
  const joined = exchanges.join(" ").toLowerCase();
  if (joined.includes("google") || joined.includes("aspmx") || joined.includes("smtp.google")) {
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

async function checkDomain(domain) {
  let mx = [];
  let hasSpf = false;
  try {
    const records = await dns.resolveMx(domain);
    mx = records.sort((a, b) => a.priority - b.priority).map((r) => r.exchange.toLowerCase());
  } catch {
    mx = [];
  }
  try {
    const txt = await dns.resolveTxt(domain);
    hasSpf = txt.some((parts) => parts.join("").toLowerCase().includes("v=spf1"));
  } catch {
    hasSpf = false;
  }
  return {
    domain,
    mxProvider: classifyProvider(mx),
    mxRecords: mx.slice(0, 3),
    hasSpf,
  };
}

const results = await Promise.all(domains.map(checkDomain));
console.log(JSON.stringify(results, null, 2));
