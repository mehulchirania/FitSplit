// Usage: node scripts/smoke-check.mjs <baseUrl>   (or: npm run smoke -- https://example.com)
// Read-only: two GET requests, no auth, no writes. Safe against production.
const base = (process.argv[2] || process.env.SMOKE_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failed++;
};

try {
  const home = await fetch(base + "/", { redirect: "manual" });
  check("landing returns 200", home.status === 200, `status ${home.status}`);
  const csp = home.headers.get("content-security-policy");
  check("Content-Security-Policy present", !!csp);
  check("CSP has default-src or script-src", !!csp && /(default|script)-src/.test(csp));
  for (const h of ["x-frame-options", "x-content-type-options", "referrer-policy", "strict-transport-security"]) {
    check(`header ${h}`, home.headers.has(h));
  }

  const plan = await fetch(base + "/plan/push-pull-legs", { redirect: "manual" });
  check("a plan page returns 200", plan.status === 200, `status ${plan.status}`);
  const day = await fetch(base + "/plan/push-pull-legs/push", { redirect: "manual" });
  check("a day page returns 200", day.status === 200, `status ${day.status}`);
  const start = await fetch(base + "/start", { redirect: "manual" });
  check("the setup page returns 200", start.status === 200, `status ${start.status}`);
} catch (e) {
  check("server reachable", false, e.message);
}
process.exit(failed ? 1 : 0);
