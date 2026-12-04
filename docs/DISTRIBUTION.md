# Distribution policy

Owner decision, 2026-12-04: QuantumShift is free and open source with no paid version planned. GitHub is the single source of truth. Hugging Face Static Spaces is the primary public delivery channel; keep QuantumShift-STAGING private. No IONOS, DNS or other hosting changes. Optional self-hosting/Apache configuration is retained for later use.

## Source and release separation
All functional changes originate in GitHub and pass review and CI. The [public QuantumShift Space](https://huggingface.co/spaces/gcjordi/QuantumShift) receives only the exact validated build, license/third-party notices, SBOM, checksums, and build/source identifiers. Do not edit the application independently in HF. Do not publish private STAGING history. No tokens, backend, analytics, accounts, or paid compute needed. Standalone HTML comes from the same build.

## Public evaluation vs production
The public v0.2.0-alpha, launched on 2026-12-04, is for synthetic test keys and documents only. This is not a production-ready migration service. Independent crypto review is still required before recommending sensitive or production use; retain clear warnings and do not claim certification. The prior private evaluation guide remains historical. The initial launch is recorded in [issue #3](https://github.com/gcjordi/quantumshift/issues/3). Independent review and remaining hosted and mobile checks are tracked in [issue #6](https://github.com/gcjordi/quantumshift/issues/6). IONOS is not a release dependency.

## Public repository checks and build provenance
Review all branches, tags, commits, issues, pull requests, workflow logs/artifacts and settings for accidental sensitive data, private identifiers and licensing. A pattern scan is only a first pass; a human must review findings and repository history. The GitHub repository is public; visibility changes remain an owner action. The [v0.2.0-alpha HTML build attestation](https://github.com/gcjordi/quantumshift/attestations/76438845) records the artifact's provenance. Verify against the expected repository and workflow identity. A checksum alone does not authenticate origin, and the attestation does not replace checking the bytes delivered by the hosted demo.

## Publish and rollback
Generate a release candidate from GitHub with all CI gates green and complete notices. Verify digest and provenance, privately stage identical bytes, then create/update public Static Space once the owner approves. Verify anonymous HTTPS access, delivered HTML digest, CSP and response headers; note HF header customization limitations. If the hosted profile cannot support the intended safety guarantees, retain experimental-only status and recommend verified standalone evaluation. Roll back to previous approved artifact or disable public distribution on failure. Never copy secrets from private staging.
