#!/usr/bin/env node

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SECRET_PATTERNS = [
  { name: "Clerk secret key", regex: /CLERK_SECRET_KEY\s*=\s*[^\s"']+/i },
  {
    name: "Supabase service role key",
    regex: /SUPABASE_SERVICE_ROLE_KEY\s*=\s*[^\s"']+/i,
  },
  { name: "GitHub token", regex: /\bgh[opurs]_[A-Za-z0-9_]{20,}\b/ },
  { name: "OpenAI key", regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  {
    name: "AWS access key",
    regex: /\b(A3T|AKIA|ASIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA)[A-Z0-9]{16}\b/,
  },
  {
    name: "Private key block",
    regex: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  },
];

const ALLOWLIST = new Set([
  "apps/web/.env.example",
  ".env.example",
  "README.md",
]);

function getStagedFiles() {
  const output = execSync("git diff --cached --name-only --diff-filter=ACM", {
    encoding: "utf8",
  }).trim();

  if (!output) {
    return [];
  }

  return output.split(/\r?\n/).filter(Boolean);
}

function isLikelyBinary(buffer) {
  const sample = buffer.subarray(0, 8000);
  for (const byte of sample) {
    if (byte === 0) {
      return true;
    }
  }
  return false;
}

function main() {
  const files = getStagedFiles();
  const hits = [];

  for (const file of files) {
    const normalized = file.replace(/\\/g, "/");
    if (ALLOWLIST.has(normalized)) {
      continue;
    }

    const absolute = path.resolve(process.cwd(), file);
    if (!fs.existsSync(absolute)) {
      continue;
    }

    const contentBuffer = fs.readFileSync(absolute);
    if (isLikelyBinary(contentBuffer)) {
      continue;
    }

    const content = contentBuffer.toString("utf8");
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.regex.test(content)) {
        hits.push({ file: normalized, pattern: pattern.name });
      }
    }
  }

  if (hits.length > 0) {
    console.error("Secret scan failed. Possible secrets detected in staged files:");
    for (const hit of hits) {
      console.error(`- ${hit.file}: ${hit.pattern}`);
    }
    console.error(
      "Commit blocked. Move secrets into local env files and rotate exposed keys.",
    );
    process.exit(1);
  }

  console.log("Secret scan passed.");
}

main();
