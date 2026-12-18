import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Tracking code belongs to another change and is not part of the seller copy.
const SKIP = [/^app\/api\/track\//, /^app\/lib\/track\.ts$/];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(ts|tsx|css)$/.test(name) && !SKIP.some((r) => r.test(p)) ? [p] : [];
  });
}

const SOURCES = [...files("app"), ...files("src")].map((path) => ({ path, text: readFileSync(path, "utf8") }));

// Dropshipping (a seller anywhere stocks/markets/ships; NOTMADE runs the UAE storefront, selling and
// compliance) is now a real, named program - see app/landing/content/in.ts DROPSHIP - so marketing
// copy about selling in/across the UAE from outside it is no longer banned. What stays banned is the
// OLD, never-built idea of a seller holding one agreement that covers both countries directly
// (an "addendum", a single seller flagged "uae approved", a merged /dashboard/uae route): that is
// still not how this works even with dropshipping, which runs through its own program, not a flag on
// an India seller's existing agreement.
const BANNED: RegExp[] = [
  /uae_from_india/, /addendum/i, /isUaeApproved|uaeApproved|UAE_NOT_APPROVED/, /approved for (the )?uae/i,
  /uaeAgreement/, /\/dashboard\/uae/,
];

describe("no merged-agreement cross-selling in the panel", () => {
  it.each(BANNED.map((r) => [String(r), r] as const))("%s does not appear", (_, pattern) => {
    expect(SOURCES.filter((s) => pattern.test(s.text)).map((s) => s.path)).toEqual([]);
  });

  it("only the country rules send the UAE listing flag", () => {
    const users = SOURCES.filter((s) => /sell_in_uae|price_aed.*fd\.append|fd\.append\("price_aed/.test(s.text)).map((s) => s.path);
    expect(users).toEqual(["app/lib/currency.ts"]);
  });

  it("has no password fields or routes, other than the Shopify-reviewer login", () => {
    // app/review-login is a single, fixed, non-real test account so Shopify's App Store reviewer
    // can sign in (their policy forbids OTP/2FA/SSO) — not a real seller password feature.
    const REVIEWER_LOGIN = /^app\/review-login\//;
    const hits = SOURCES.filter((s) => !REVIEWER_LOGIN.test(s.path) && /type="password"|sellers\/approve/.test(s.text)).map((s) => s.path);
    expect(hits).toEqual([]);
  });
});
