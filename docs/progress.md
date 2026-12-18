# Milestone record • 18 December 2026

## M1 delivered locally

- Requirements baseline, TD1 conflict review, V-model links, ownership, logical data dictionary and diagrams.
- Next.js and Spring Boot with PostgreSQL 18, Flyway V1, strict TypeScript, French and English, two themes, live polling, retry, health and OpenAPI.
- Native Windows start and stop, private cluster, separate integration database, optional Compose and GitHub workflows.

## Evidence on this laptop

BF-001 and CA-001 passed locally. Reproduce from the [README](../README.md).

Check | Observed
---|---
TU-001 StatusTest | Passed missing marker and unavailable datasource checks
TI-001 PlatformTest | Passed migration-backed status, aggregate health, OpenAPI and denial checks
TS-001 and TA-001 | Four Playwright tests passed in Chrome including keyboard, language/theme, failed API, storage outage and retry
Build | Maven verify on Java 21 passed with the API running. ESLint, strict type check and Next production build passed
Operational drill | Database 55432 offline produced 503 storage, recovery returned 200 ready. Existing 5432 remained available. Stop and restart preserved the migration
Tooling | Compose config validated. npm audit --omit=dev reported zero known vulnerabilities at test time

## Remaining work

Next is M2 identity, permission checks, recovery, customers, classification and restrictions. Then M3 catalog and stock, M4 cart and pricing, M5 confirmation and payment, M6 logistics, M7 returns and support, M8 analytics, M9 extraction, M10 hardening and M11 portfolio polish. No checkout, real transactions, customer accounts or business demo records are present.

No known blocking defect for the local readiness demo. Docker runtime, hosted checks, restore drills, k6 and production capacity remain unverified here. A successful health check does not establish capacity or availability targets. Mockito reports a dynamic agent warning under Java 21. Configure an explicit test agent before moving to a runtime that disables dynamic attachment. The native launcher uses a separate runtime jar to avoid Windows file locks. Local keys rely on the user's filesystem permissions. Use protected deployment secrets and least-privilege service roles before deploying elsewhere.

Keep the shared order and inventory transaction per [ADR 002](architecture/design.md). Close [ADR 001](decisions/001-policies.md) with the business owner before enabling ambiguous rules. Introduce forms, charts, messaging, test containers and distributed monitoring when the corresponding workflows exist.
