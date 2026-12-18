# FastDelivery • ENSIAS

The system supports a Moroccan retailer from discovery to after-sales support. MAD is the accounting currency. Academic demonstrations use fictional records, simulated routes and sandbox payments only. The complete supplied baseline is in [the case file](case.md). M1 proves deployment and connectivity. The [local shop demo](../decisions/003-store-demo.md) adds a working subset of the customer and operator workflows.

## Stakeholders and use cases

Each row describes the initiating actor, precondition, normal action and exceptional outcome. Require backend permission and resource ownership for every protected action. Staff rights never follow from customer identity alone.

ID | Actor and precondition | Flow and outcome | Exception
---|---|---|---
UC-001 | Visitor with web access | Load or refresh readiness and see current service state | Failed check shows degraded state and retry
UC-002 | Customer with verified identity | Maintain profile and addresses, browse history, recover access | Invalid logins count toward blocking
UC-003 | Administrator with IAM permission | Manage users, grants, restrictions and settings, inspect health and audit | Deny and audit unauthorized changes
UC-004 | Commercial manager with catalog access | Maintain categories, product images, prices and campaigns, analyze segments | Reject duplicate SKU
UC-005 | Inventory manager with warehouse access | Receive, adjust, transfer and inspect stock, reservations and alerts | Reject negative sellable stock
UC-006 | Active customer with eligible cart | Search, filter, sort and page products, quote, redeem points and confirm | Stock conflict rolls back entire confirmation
UC-007 | Customer with confirmation | Pay, view invoice and track or cancel before dispatch | Third failure ends payment flow
UC-008 | Preparation staff with eligible paid order | Check quantities and mark prepared | Reject invalid transition
UC-009 | Delivery manager with scheduled work | Select mode, pickup point and agent, inspect capacity | Reject over-allocation
UC-010 | Assigned agent with shipment | Record progress, delivery or failure in timeline | Deny another agent
UC-011 | Customer with delivery | Request item return or file complaint with evidence | Reject ineligible lines or unsafe file
UC-012 | Support agent with assigned case | Exchange messages, validate returns and resolve complaints with notes | Deny unauthorized resolution
UC-013 | Accountant with billing access | Reconcile attempts, export reports, inspect arrears and authorize refund | Reject excess refund
UC-014 | Executive with read grant | Filter KPIs by date/category and export CSV | Deny mutation
UC-015 | Operator with backup access | Restore isolated copy and verify consistency | Escalate gaps in WAL

## Nonfunctional baseline

- ENF-001 • 100,000 customers and 500 simultaneous users. Fast search and continuous availability are required. Proposed production targets are p95 search below 400 ms, under 1% failed requests and 99.9% monthly availability. No local capacity inference.
- ENF-002 • Daily full backups plus continuous archived WAL, RPO ≤15 minutes. Retain immutable audit history five years. See recovery plan.
- ENF-003 • TLS, irreversible password hashes, rate limits, least privilege, validated DTOs and uploads, CSRF defense, narrow origin policy, protected secrets and verified webhook signatures.
- ENF-004 • Atomic order/reservation and consistent payment records. Deduplicate commands and events. Preserve money and audit history.
- ENF-005 • Keyboard, reduced motion, mobile through desktop, French and English, light and dark. Keep local mode viable on 16 GB with no GPU.
- ENF-006 • Versioned JSON APIs, safe errors, correlation and health. Track latency, errors, jobs, inventory discrepancies, login and payment failures privately.

Academic reviewers evaluate traceability and repeatability. Operations owns restore drills and availability. Business owners must approve policy changes in the decision log.
