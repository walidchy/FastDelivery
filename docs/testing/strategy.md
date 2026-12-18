# Verification plan

Use a V cycle per increment because validated requirements need controlled changes and an observable test oracle before implementation. Baseline scope against acceptance, system design against end-to-end flows, interfaces against integration and invariants against unit tests. Record change rationale, affected IDs, owner approval and regression evidence before rebaselining.

Each trace row defines preconditions, inputs and expected outputs. TU isolates the rule, TI exercises the owner and real PostgreSQL or collaborating port, TS drives the user workflow, TA checks the stated outcome with stakeholders. M1 maps TU-001 to StatusTest, TI-001 to PlatformTest, TS-001 and TA-001 to Playwright. Repeat against unavailable DB, denied routes, mobile, keyboard and reduced motion.

For later releases run threshold neighbours, deterministic clocks, two synchronized connections for last stock, redemption and capacity, duplicate callbacks, cancellations and outbox retries. Reconcile balances and history after each race. Browser journeys cover registration to delivery, points purchase, failure, cancellation, refund and complaint. Load a production-like isolated fixture of 100k fictional customers, ramp to 500 concurrent users with representative search and checkout mix and report latency, errors and invariant violations.

Daily encrypted base backup off host plus continuous WAL shipping with proposed archive_timeout 60s. Alert on archive lag before 15 minutes. Restore a base backup in isolation, replay WAL to a recorded timestamp, compare committed probes, orders/reservations and payment totals. Record actual data loss and restore duration. Restrict and test five-year immutable audit retention. These production controls require deployment and drills.
