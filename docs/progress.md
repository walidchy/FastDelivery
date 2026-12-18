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

## Storefront demo after M1

Local verification on December 18 passed five JUnit tests, six Chrome Playwright tests, ESLint, strict TypeScript, Maven packaging and the Next production build. CommerceTest used separate transactions to race two buyers for the final unit. One succeeded and the other received STOCK. A separate reconciliation on the demo database found zero SKU reservation mismatches. Compose syntax validated. These are functional checks and do not establish production capacity.

The local demo covers portions of M2–M8. See [ADR 003](decisions/003-store-demo.md). Browser behavior is exercised in apps/web/tests/shop.spec.ts and the Java rules in CommerceTest. The original readiness tests now navigate to /status.

| Trace rows | Implemented demo scope | Remaining scope |
|---|---|---|
| BF-002–004 | Customer registration, BCrypt, opaque 12-hour sessions, ownership, staff login, five-attempt throttle, prior 12 complete months of net purchases | Granular roles, unlock and recovery, arrears, classification history and scheduled close |
| BF-005–008 | 16 products, browser search, filters, price and quantity editing, constrained reservations, limited cart | Catalog authoring, multiple warehouses, transfers, server-side catalog pagination |
| BF-009–017 | BigDecimal quotes, tier and P1–P5, points, atomic checkout, replay protection, paid snapshot, printable invoice, pre-dispatch reversal | Payment failures and retries, separate provider reconciliation, immutable ledger, approved cash policy |
| BF-018–023 | Shipping quotes, operator dispatch and delivery, order events, full returns and tickets | Capacity planning and agents, partial returns, attachments, external notifications and hardened audit retention |
| BF-024 | Date and status filters, net simulated receipts, average, stage breakdown, stock totals and CSV | Executive analytics across customer cohorts, inventory, support and logistics |

Desktop and mobile layouts were inspected in Chrome. A separate two-session exercise followed an express order in Salé through preparation, shipment, delivery, return approval and refund. Native development only. The shop is one prototype module and uses a single stock balance per SKU. Do not expose it publicly.

## Remaining work

Complete the open rows above before distributed extraction (M9), hardening (M10) and portfolio validation (M11). No real funds or carriers are involved.

No known blocking defect for the local readiness demo. Docker runtime, hosted checks, restore drills, k6 and production capacity remain unverified here. A successful health check does not establish capacity or availability targets. Mockito reports a dynamic agent warning under Java 21. Configure an explicit test agent before moving to a runtime that disables dynamic attachment. The native launcher uses a separate runtime jar to avoid Windows file locks. Local keys rely on the user's filesystem permissions. Use protected deployment secrets and least-privilege service roles before deploying elsewhere.

Keep the shared order and inventory transaction per [ADR 002](architecture/design.md). Close [ADR 001](decisions/001-policies.md) with the business owner before enabling ambiguous rules. Introduce forms, charts, messaging, test containers and distributed monitoring when the corresponding workflows exist.
