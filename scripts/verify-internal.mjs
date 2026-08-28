/**
 * Smoke-verify a running instance over HTTP.
 *
 * Defaults to http://web.railway.internal:3000 — the service's private address
 * inside the Railway project. That matters when the public hostname is not
 * routing yet: the deployed instance can still be checked from inside the
 * private network, which separates "the application works" from "the edge and
 * the certificate are ready".
 *
 *   node scripts/verify-internal.mjs
 *   VERIFY_BASE=https://stage.bm-com.crystic.ca node scripts/verify-internal.mjs
 *
 * Exits non-zero on the first failed expectation, so it is usable as a deploy
 * gate as well as by hand.
 */
const BASE = process.env.VERIFY_BASE ?? "http://web.railway.internal:3000";

let failures = 0;

function check(label, ok, detail = "") {
  console.log(`${ok ? "  ok  " : "FAIL  "}${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
  return { res, body: await res.text() };
}

console.log(`verify-internal: ${BASE}`);

// Pages render.
for (const path of ["/", "/about", "/services", "/contact"]) {
  try {
    const { res, body } = await get(path);
    check(`GET ${path} 200`, res.status === 200, `got ${res.status}`);
    check(
      `GET ${path} noindex header`,
      (res.headers.get("x-robots-tag") ?? "").includes("noindex"),
      res.headers.get("x-robots-tag") ?? "absent",
    );
    check(
      `GET ${path} exactly one <h1>`,
      (body.match(/<h1[\s>]/g) ?? []).length === 1,
      `${(body.match(/<h1[\s>]/g) ?? []).length} found`,
    );
    check(
      `GET ${path} staging banner present`,
      body.includes("placeholder content"),
    );
  } catch (error) {
    check(`GET ${path}`, false, String(error));
  }
}

// Security headers, checked once.
try {
  const { res } = await get("/");
  check("nosniff", res.headers.get("x-content-type-options") === "nosniff");
  check("frame deny", res.headers.get("x-frame-options") === "DENY");
  check(
    "CSP frame-ancestors",
    (res.headers.get("content-security-policy") ?? "").includes(
      "frame-ancestors 'none'",
    ),
  );
} catch (error) {
  check("security headers", false, String(error));
}

// robots.txt disallows everything.
try {
  const { res, body } = await get("/robots.txt");
  check("robots.txt 200", res.status === 200, `got ${res.status}`);
  check("robots.txt disallows all", /Disallow:\s*\/\s*$/m.test(body));
} catch (error) {
  check("robots.txt", false, String(error));
}

// Unknown paths 404 rather than 200-ing a blank page.
try {
  const { res, body } = await get("/no-such-page");
  check("unknown path 404", res.status === 404, `got ${res.status}`);
  check("404 page rendered", body.includes("not part of the preview"));
} catch (error) {
  check("unknown path", false, String(error));
}

console.log(
  failures === 0
    ? "verify-internal: all checks passed"
    : `verify-internal: ${failures} check(s) failed`,
);
process.exit(failures === 0 ? 0 : 1);
