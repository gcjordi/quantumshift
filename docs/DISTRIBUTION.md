# Distribution policy

Owner decision, 2026-12-04: QuantumShift is free and open source with no paid version planned. GitHub is the single source of truth. Hugging Face Static Spaces is the primary public delivery channel; keep QuantumShift-STAGING private. No IONOS, DNS or other hosting changes. Optional self-hosting/Apache configuration is retained for later use.

## Source and release separation
All functional changes originate in GitHub and pass review and CI. The public Space (planned name gcjordi/QuantumShift) receives only the exact validated build, license/third-party notices, SBOM, checksums, and build/source identifiers. Do not edit the application independently in HF. Do not publish private STAGING history. No tokens, backend, analytics, accounts, or paid compute needed. Standalone HTML comes from the same build.

## Public evaluation vs production
A public experimental alpha, if approved after the pre-publication gates, is for synthetic material only. This is not a production-ready migration service. Independent crypto review is still required before recommending sensitive or production use; retain clear warnings and do not claim certification. The prior private evaluation guide remains historical. Public release gates are tracked in issue #3; IONOS is no longer a release dependency.

## Before changing GitHub visibility
Review all branches, tags, commits, issues, pull requests, workflow logs/artifacts and settings for accidental sensitive data, private identifiers and licensing. A pattern scan is only a first pass; a human must review findings and repository history. GitHub visibility change is an owner action; no public publication has been performed. Do not change visibility merely to obtain attestations before the review. After public visibility, evaluate GitHub artifact attestations without new paid services and verify the attestation against the expected repository and workflow identity. If unavailable, do not misrepresent checksum integrity as origin authentication.

## Publish and rollback
Generate a release candidate from GitHub with all CI gates green and complete notices. Verify digest and provenance, privately stage identical bytes, then create/update public Static Space once the owner approves. Verify anonymous HTTPS access, delivered HTML digest, CSP and response headers; note HF header customization limitations. If the hosted profile cannot support the intended safety guarantees, retain experimental-only status and recommend verified standalone evaluation. Roll back to previous approved artifact or disable public distribution on failure. Never copy secrets from private staging.
