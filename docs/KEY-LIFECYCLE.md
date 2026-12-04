# Key lifecycle design and assurance evidence

Status: experimental, not released; no reusable private key UI or production approval.

## Evidence (2026-12-04)
- Portable browser matrix and regression workflow: passed on the prior experimental commit.
- Assurance run 47347655524: 25 ML-KEM-768 and 25 ML-DSA-65 ACVP keyGen sample cases; npm audit: 0 reported vulnerabilities; 6 registry signatures and 4 attestations; CycloneDX SBOM generated; repeated bundle build matched.
- Exact lockfile recovered from the successful run, SHA-256 09bf2126ca909fa866d87c2695012a7fdba21369e52499543714f269e122fdfe. Subsequent CI requires npm ci and checks digest. New runs must pass before this evidence applies to the updated revision.
- These tests are neither complete ACVP coverage nor FIPS validation nor independent security review.

## Key lifecycle
Use independent CSPRNG seeds, never derive PQC keys from classical keys or user passwords.
Public keys: DER SubjectPublicKeyInfo with absent algorithm parameters, PEM per RFC 7468.
Private keys: seed-only OneAsymmetricKey/PKCS8 version 0, RFC 9935 (ML-KEM) and RFC 9881 (ML-DSA). Seed is equivalent to private key and must be treated as secret. Test serialization using synthetic keys in memory only, not a user-visible export API.
References: https://www.rfc-editor.org/rfc/rfc9935.html and https://www.rfc-editor.org/rfc/rfc9881.html

Before private export: select a reviewed, interoperable authenticated encryption container; evaluate age passphrase mode and other standards, avoid inventing a container or unauthenticated CBC by default. Require strong passphrase or recovery policy, bounded KDF costs, tamper/wrong-password tests, independent tool interoperability, no plaintext download and no telemetry/storage. JS zeroization is best effort, not a guarantee. Never request production secrets in this alpha.
File signatures and encryption require separate interoperable formats and negative tests; a KEM is not a standalone file encryption scheme.
