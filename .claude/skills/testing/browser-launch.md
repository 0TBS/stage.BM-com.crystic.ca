# Launching the browser

Browser tests in this environment fail at every HTTPS navigation unless Chromium is
launched with one extra argument. Use the configuration below for every browser test.
Without it, `page.goto` on any `https://` URL returns `net::ERR_CONNECTION_RESET`
and every check in the browser section of `SKILL.md` is unreachable.

## The configuration

```js
const browser = await chromium.launch({
  args: ['--no-sandbox', '--ssl-version-max=tls1.2'],
  proxy: { server: process.env.HTTPS_PROXY },
});
const context = await browser.newContext();   // no ignoreHTTPSErrors
```

Both parts are required:

- `--ssl-version-max=tls1.2` is the fix. See below for why.
- `proxy: { server: process.env.HTTPS_PROXY }` — outbound HTTPS is proxied. Chromium
  does not read the proxy environment variables, so it must be passed explicitly.

`ignoreHTTPSErrors` is **not** set, and must not be. It does not help — the reset happens
before certificates are evaluated — and it would silently disable the certificate checking
that the deployment verification depends on.

If Playwright reports `Executable doesn't exist`, the installed Chromium build does not
match the Playwright version. Do not run `playwright install`; pin the binary instead:

```js
executablePath: '/opt/pw-browsers/chromium'   // symlink to the installed build
```

## Why

Outbound HTTPS goes through an agent proxy that re-terminates TLS. Chromium's TLS 1.3
ClientHello carries a ~250-byte **ECH (Encrypted Client Hello) GREASE extension** that
the proxy does not tolerate: it accepts the `CONNECT`, returns
`200 Connection Established`, then discards the ClientHello and sends nothing back.
The connection resets with no proxy-side error recorded.

Capping at TLS 1.2 produces a ClientHello without the ECH extension, which the proxy
handles normally. No Chromium flag removes ECH while keeping TLS 1.3 — the
`EncryptedClientHello` feature flag and the `PostQuantumKeyAgreementEnabled` enterprise
policy were both tried and neither removes it.

The cap is not a security reduction in any way that affects what these tests verify.
The proxy re-terminates TLS regardless, so the browser has never validated the origin
server's real certificate — it validates the proxy's. What the browser still does, and
what the cap leaves intact, is reject an invalid certificate: `expired.badssl.com` fails
with `ERR_CERT_DATE_INVALID` under this configuration, which is the check that proves
verification is still on.

This is a property of the execution environment, not of any application under test.
A site that these tests reach over TLS 1.2 still serves TLS 1.3 to real users.

## What this does not cover

The origin server's own TLS — protocol versions, cipher suites, certificate chain and
expiry as a real user's browser would see them — cannot be verified from inside this
environment by any tool, because the proxy re-terminates every connection. `CLAUDE.md`
§9 step 9 ("verify SSL") and the SSL portion of `production-deployment` must therefore be
satisfied from outside: Cloudflare's own SSL/TLS status for the zone, Railway's
certificate status for the domain, or an external checker. Do not report origin SSL as
verified on the strength of a browser test run here.

## Verifying the configuration still works

```js
// must load
await page.goto('https://example.com');
// must throw ERR_CERT_DATE_INVALID — proves verification is on
await page.goto('https://expired.badssl.com');
```

If the first fails, re-diagnose rather than reaching for `ignoreHTTPSErrors`. Compare a
working client through the same proxy — `curl -x "$HTTPS_PROXY" https://example.com` —
before concluding the network is at fault.
