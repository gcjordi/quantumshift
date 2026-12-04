# Architecture and threat model — alpha

## Scope and trust boundaries
Static single HTML artifact built from source modules and CSS. No network API, persistence or analytics in application code. Meta CSP forbids outbound connections and requires exact script/style hashes. A hosted deployment must add HTTPS, server CSP (including frame-ancestors 'none'), Referrer-Policy, X-Content-Type-Options, and restrictive Permissions-Policy; avoid third-party scripts, service workers, external assets and analytics. Meta CSP cannot enforce frame-ancestors. Do not equate CSP with assurance against malicious hosting: compromised hosting can replace the whole page and its CSP. A digest only helps when authenticated independently. Signed releases and reproducible builds are later gates.

## Assets and threats
Public keys and certificate metadata can still be sensitive. Private keys and documents are out of scope. Untrusted inputs can be malformed; input size is capped, TLV lengths checked, unknown algorithms never deemed PQ-safe. The parser is intentionally limited, not a general ASN.1 validator, does not verify signatures, certificate chains, expiry, point validity, or RSA security. No trust in a pasted certificate is inferred. No guarantee of RAM erasure, protection from extensions, browser/OS compromise, or physical access. JavaScript cannot assure constant-time behavior. A temporary native CryptoKey is non-extractable, not persistent; test secrets are overwritten best effort only. No private-key export in this version. Never use keys produced by the lab for migration.

## Registry and migration policy
NIST FIPS 203 (ML-KEM), 204 (ML-DSA), 205 (SLH-DSA; not implemented); NIST CSWP 39upd1 crypto agility. RFC 9935 and 9881 for public key OIDs. The WebCrypto modern algorithms draft defines native experimental support. No proprietary hybrid combiner, ciphertext format or private-key wrapping scheme. ML-KEM is a KEM, not general encryption. Use standardized protocol-native hybrid key exchange; authentication/certificates are separate. Changing a key does not update a remote system or recover old confidentiality. Never retire old decryption keys until recovery and retention are verified. No scoring or certification based on one key.

## Milestones / gates
1. Alpha: structural analyzer and plan; native lab behind capability/error gate.
2. Validate real browsers (Chromium, Edge, Firefox, Safari; mobile), CSP and offline execution. Expand ASN.1 and fuzz testing. Obtain official ACVP vectors and independent interoperability evidence. Add tests for corrupted inputs and dependency SBOM.
3. Evaluate native support versus pinned vetted library/wasm; noble-post-quantum candidate does not claim constant time and requires independent review. Use signed, pinned builds. Design standards-based protected key export and import with interoperability and recovery tests. No fallback to classical-only under PQC label.
4. Evaluate age 1.4 hybrid file encryption spec and implementation, not custom protocol; use independent vectors. Signature verification and migration workflows.
5. Security review, authenticated releases, staging hosted tests and publish only after gates. No claim of FIPS module validation or formal certification.

## References
- https://csrc.nist.gov/pubs/fips/203/final
- https://csrc.nist.gov/pubs/fips/204/final
- https://csrc.nist.gov/projects/post-quantum-cryptography
- https://csrc.nist.gov/pubs/cswp/39/upd1/considerations-for-achieving-crypto-agility/final
- https://www.rfc-editor.org/rfc/rfc9935.html
- https://www.rfc-editor.org/info/rfc9881/
- https://wicg.github.io/webcrypto-modern-algos/
- https://github.com/paulmillr/noble-post-quantum
- https://github.com/FiloSottile/age/releases
