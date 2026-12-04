# Portable PQC engine evaluation

Status: experimental candidate only; no production approval.

Candidate: @noble/post-quantum 0.7.1 (MIT), subject to registry integrity, dependency lock, advisory and independent review. Upstream explicitly does not claim constant-time JS execution; self-audit and independent vector reproducibility are not independent security audits. https://github.com/paulmillr/noble-post-quantum

Native WebCrypto remains preferred when available. No silent downgrade or substitution. A portable implementation must be explicit, offline-bundled, identified in reports, and disabled for sensitive use until acceptance.

Acceptance:
- Pin exact dependencies and lockfile, generate SBOM, check provenance and vulnerabilities.
- NIST ACVP known-answer tests for ML-KEM-768 and ML-DSA-65; cross-engine interop with native Node/OpenSSL, including invalid input and tampering.
- Browser matrix Chromium, Firefox, WebKit; mandatory actual portable operations, not just graceful rejection.
- No secret export or persistence in this evaluation; no network after page load.
- Independently review side-channel risks and key serialization before enabling reusable keys.
- Use established interoperable formats for protected private keys and file encryption; no bespoke hybrid protocol.

Baseline: run 47345787162: native Chromium and Node passed both algorithms; Firefox and WebKit returned unavailable or failed, with UI fail-closed tests passing. All four jobs passed. This is not a FIPS validation.
