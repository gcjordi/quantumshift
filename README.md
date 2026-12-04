# QuantumShift v0.1.0-alpha

CyberAssistant initiative · 2026-12-04 · Apache-2.0

**Experimental, not for production or sensitive material.** Open `index.html` in a modern browser, or serve it over HTTPS. No installation, external scripts, backend, accounts or telemetry are required by the app. A browser or hosting environment may independently collect metadata. Verify the SHA-256 digest via an independently trusted channel before opening. The application is not independently audited.

## What works
- Structural identification of one PEM SPKI public key, PKCS#1 RSA public key or X.509 certificate at a time. Recognition of RSA, RSA-PSS, named EC, X25519/X448, Ed25519/Ed448, ML-KEM and ML-DSA OIDs. Unknown OIDs remain unknown. No cryptographic or certificate validation; malformed material may still pass limited structural checks.
- Local JSON report containing metadata, not the original key.
- Migration checklist tailored to encryption/key exchange, signature, SSH or TLS. No actual conversion or changes to remote systems.
- Experimental native WebCrypto trial for ML-KEM-768 and ML-DSA-65; temporary keys are not persisted or exported, and unsupported operations fail closed. Native PQC execution has not yet been validated in a compatible browser. No classical fallback.
- Catalan, Spanish and English UI (technical profile names in English).

Try `examples/rsa-public.pem`, a generated public-only test fixture. Never paste a private key. The analyzer rejects PEM private key markers, but it is not a DLP system.

## Rebuild and test
`python3 build.py` produces the single-file `index.html` with hashes in a restrictive meta CSP. No third-party dependencies. `node --test tests/core.test.mjs` requires Node 22+ and OpenSSL 3.5+ (PQC fixture support). `python tests/browser.py` requires Python Playwright and `/usr/bin/chromium`; browser test is currently blocked by sandbox navigation policy. See tests/results.txt and tests/browser-results.txt for actual results. The browser test is not a NIST conformance suite.

## Publication gates
Do not promote alpha as a public migration service. Verify actual browser behavior, including local/offline mode and CSP; add negative/fuzz tests, ACVP vectors and cross-implementation tests; select an audited engine for broad browser support, define interoperable protected private-key export, and independently review cryptographic design and supply chain. See docs/ARCHITECTURE.md. Development is private. No public deployment, DNS or domain changes have been performed.
