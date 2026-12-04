# Security policy

QuantumShift is an experimental research and education project. Current alpha builds are for synthetic keys and files only. No independent audit or FIPS validation is claimed. No production support commitment or paid tier is planned.

Report suspected vulnerabilities privately to info@tecch.eu (subject: QuantumShift security). Do not include production keys, recovery codes, personal data or confidential files. Provide the affected version, browser/OS, a synthetic reproduction, impact and relevant non-sensitive diagnostics. Please coordinate disclosure with the maintainer; do not post exploit details in public issues before coordination. No bug bounty is promised.

Known limitations: JavaScript timing and memory-erasure guarantees, browser/extension/OS trust, authenticity of public keys, structural-only PEM analyzer, scrypt memory pressure, and hosting-origin integrity. No secret recovery service. See docs/DISTRIBUTION.md and docs/PRIVATE-STAGING-SECURITY.md. A valid signature does not establish identity.
