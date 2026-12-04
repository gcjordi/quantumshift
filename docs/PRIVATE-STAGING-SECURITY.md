# Private staging security and release gates

Status: staging preparation only. No public deployment and no production key material.

## Source review (2026-12-04)
Reviewed analyzer core and UI, integrated toolkit UI, hybrid age wrapper and bundle builder. This is a targeted internal review, not independent assurance. Findings:
- Global clear omitted analyzer plan/native lab state and outstanding async analyzer reads could restore cleared input. Isolated hardened analyzer adapter now invalidates outstanding work and clears all results. Back/forward cache restoration also clears toolkit state. New regressions pending.
- Integrated analysis reports incorrectly identified version 0.1.0-alpha. Corrected to 0.2.0-private-alpha; regression added.
- Browser CSP meta cannot implement frame-ancestors. Builder now emits a separate hosting header profile with the exact script/style hashes, frame-ancestors none, no-store, nosniff, no-referrer, X-Frame-Options DENY, restricted Permissions-Policy. Example Apache config is not deployed; validate compatibility first.
- Native trial and portable implementations are distinct. Age dependencies include a second Noble PQC version; both graphs remain locked and require independent review.
- No proof of constant-time JS, guaranteed memory zeroization, trust of supplied public keys, or availability on low-memory mobile devices. No full PKI trust validation. Private alpha remains for synthetic data only.

## Staging procedure
Use a dedicated HTTPS origin, not a path on an existing application. Restrict access at the server or reverse proxy before publishing any file. Serve only the validated HTML, no directory browsing, no third-party scripts, analytics, service workers, or dynamic content. Use generated hosting-headers.txt as expected response profile. Apache example ionos.htaccess requires mod_headers and appropriate AllowOverride permissions. Do not copy it to a shared root; rename to .htaccess in a dedicated staging directory after confirming support. Check authenticated and unauthenticated responses, HTTPS and header equality against the generated profile, exact downloaded HTML hash, and direct-open/offline behavior. Hosting providers may apply additional headers: verify they do not weaken controls or prevent the intended operation. Do not use shared-origin cookies for this application.
No credentials, DNS, access-control or deployment changes have been performed by this document.

## Release authentication
Current private artifact has an SHA-256 digest recorded by GitHub Actions and a reproducible HTML build; that is integrity/traceability, not an independent origin signature. Before public release, select a release-signing identity controlled by the owner, publish its verification trust anchor through a separately authenticated channel and verify signatures on a clean environment. Never create a persistent signing secret in source control or chat. A checksum distributed only next to the file is insufficient. Evaluate supported provenance attestations for the repository/account; do not assume eligibility. Keep build metadata, lockfiles, SBOM, third-party notices, exact release digest and verification procedure. Public distribution remains blocked pending independent crypto review and physical mobile resource tests.

## Verified baseline
Private release branch release/private-alpha-v0.2.0 at caa2a381309cb06668af67d79484dd3d20e0b8a0b8d14ae920bae4ed959c76d5. Run 47354102673, artifact 15851506310. HTML SHA256 f643c724261ad7bb13f9d4604824f6d51a84d9db88e39f2eeb01bc22ef04582f. ZIP SHA256 000ea9302b2fd1463b1fc1195e7b00933474e716b4f613ca222ea097f856ee17. The subsequent hardening changes must pass fresh CI before replacing this baseline.
