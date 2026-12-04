# QuantumShift

**Open Post-Quantum Cryptography & Migration Toolkit** · CyberAssistant · Apache-2.0

Free and open-source project, with no paid tier planned. Local-first browser-based cryptography and crypto-agility education. GitHub is the authoritative source of code, versions, issues and build evidence. Hugging Face Static Spaces is the primary public distribution channel; the private STAGING Space is for acceptance testing. No IONOS deployment is required. An optional Apache deployment configuration is retained.

**[Try QuantumShift v0.2.0-alpha in your browser](https://huggingface.co/spaces/gcjordi/QuantumShift)** · [Build provenance](https://github.com/gcjordi/quantumshift/attestations/76438845)

**ALPHA / EXPERIMENTAL — use only synthetic test keys and documents.** Not independently audited, not a FIPS validation, not a qualified electronic signature, not a system security certification. Do not use for production keys or sensitive information. The public experimental launch is recorded in [issue #3](https://github.com/gcjordi/quantumshift/issues/3); private evaluation builds are not public releases.

## What the unified alpha supports

- Structural identification of public PEM SPKI keys, PKCS#1 RSA public keys and X.509 certificates: RSA, RSA-PSS, named EC, X25519/X448, Ed25519/Ed448, ML-KEM and ML-DSA identifiers; metadata-only JSON report. No mathematical validity or certificate trust validation.
- Migration planning for key establishment, signatures, SSH and TLS. No automatic conversion of classical keys, no remote infrastructure changes.
- Native WebCrypto laboratory: temporary non-exportable ML-KEM-768 and ML-DSA-65 keys where supported; no silent classical fallback.
- Portable ML-KEM-768 and ML-DSA-65 key generation with SPKI public key and seed-only PKCS#8 private key encrypted using age scrypt. Independent random 64-character recovery code; no recovery service.
- Detached ML-DSA-65 signatures and verification. A valid signature does not establish identity.
- Hybrid age ML-KEM-768 + X25519 file encryption/decryption using a separate hybrid recipient and protected identity. Maximum original file size 8 MiB.
- Catalan, Spanish and English interface; self-contained HTML; no application backend, external runtime scripts, telemetry, account or installation needed. Hosting and browser environments can independently collect metadata.

## Build the unified application

Use Node 24.22.3 and the committed dependency locks. From the repository root:

```sh
cd experimental
npm ci --ignore-scripts --no-audit --no-fund
(cd age-protection && npm ci --ignore-scripts --no-audit --no-fund)
node build-toolkit.mjs
node --test hosting-headers.test.mjs
```

Open `experimental/dist/toolkit.html` in a modern browser. Verify its digest against a trusted independent source first. Generated hosting header configuration is optional. The root `index.html` and `build.py` are the original 0.1.0 structural analyzer baseline, **not** the unified toolkit.

## Evidence and limits

Validated hardened private baseline: source commit `59148b5b5667fb9ed16e1e5fce4afd40f84990686b02caa2cd3cd996528946de`, merged in PR #2. All five workflows passed, including 50 NIST ACVP key-generation sample cases (not full conformance), Node interoperability, Go age interoperability, and actual protected key generation/sign/verify/encrypt/decrypt in Chromium, Firefox and WebKit, both HTTP loopback and direct file offline. The owner confirmed a first physical-device trial; broader resource and platform testing remains open.

The public alpha build has a GitHub attestation. This verifies build provenance, not cryptographic security or the bytes delivered by the hosted demo. Independent security and cryptographic review, broader mobile testing, and remaining hosted checks are tracked in [issue #6](https://github.com/gcjordi/quantumshift/issues/6). Browser origin compromise, malicious extensions or OS, memory remnants, unauthenticated public keys, and scrypt resource requirements are material risks. Never paste private keys into the analyzer. No guarantee of JavaScript memory erasure. See the [security policy](SECURITY.md), [distribution policy](docs/DISTRIBUTION.md) and [private alpha guide](docs/PRIVATE-ALPHA-GUIDE.md).

## Languages

**CA:** Eina gratuïta i de codi obert per explorar la criptografia postquàntica i planificar migracions. Alfa experimental, només per a dades de prova. No és una auditoria ni una certificació.

**ES:** Herramienta gratuita y de código abierto para explorar la criptografía poscuántica y planificar migraciones. Alfa experimental, solo para datos de prueba. No es una auditoría ni una certificación.

**EN:** Free and open-source toolkit for exploring post-quantum cryptography and migration planning. Experimental alpha, synthetic test data only.

## License

Apache-2.0 for QuantumShift's own code. Bundled third-party components retain their respective licenses. Build artifacts must include the complete applicable third-party license notices, lockfiles, SBOMs and integrity manifest.
