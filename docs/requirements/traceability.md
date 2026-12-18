# V-model traceability

TD1 pages 1–3 supply the academic baseline. Page 5 is a list of draft statements for critique. Reject backorders (SF05), gross stock as sellable (SF13) and cancellation after dispatch (SF18). Merge SF02, first SF28 and SF27 under RM-012. Second SF28 concerns card payments. The [case file](case.md) extends the baseline. Future rows are planned contracts, not test results.

M | Requirement | Use cases | Invariant | Given / When / Then | Owner | Test plan
---|---|---|---|---|---|---
1 | BF-001 Readiness | UC-001 | RM-001 Only report ready after reading migrated PostgreSQL | CA-001 Migrated DB / refresh / ready, outage shows retry | platform | TU-001, TI-001, TS-001, TA-001
2 | BF-002 Access | UC-002, UC-003 | RM-002 Backend grants, ownership and secure recovery | CA-002 Other profile / request / deny | identity | TU-002, TI-002, TS-002, TA-002
2 | BF-003 Classification | UC-002 | RM-003 Month-end trailing 12 months MAD thresholds 0,5000,15000,30000 give STANDARD,SILVER,GOLD,VIP and 0,3,7,10%, keep history | CA-003 4999.99,5000,15000,30000 / close / four corresponding tiers | customers | TU-003, TI-003, TS-003, TA-003
2 | BF-004 Restrictions | UC-002, UC-003 | RM-004 SUSPENDU above 3 unpaid invoices, BLOQUE after 5 failed logins in under 10 min, independent of tier | CA-004 4 arrears or 5 failures in 599s / order / deny, check 3 and 600s separately | identity | TU-004, TI-004, TS-004, TA-004
3 | BF-005 Discovery | UC-004, UC-006 | RM-005 Unique SKU, indexed filters, ALIM/ELEC/MAISON/AUTRE, exclude discontinued | CA-005 ARRETE / order / reject | catalog | TU-005, TI-005, TS-005, TA-005
3 | BF-006 Stock | UC-005 | RM-006 Sellable = recorded − reserved, 0 ≤ reserved ≤ recorded, log movements | CA-006 100 recorded 30 reserved / transfer 71 / reject both legs | inventory | TU-006, TI-006, TS-006, TA-006
3 | BF-007 Reservations | UC-005, UC-006 | RM-007 Valid order, unique allocation per line and warehouse, no oversell | CA-007 One unit / two buyers race and retry / one reservation | inventory | TU-007, TI-007, TS-007, TA-007
4 | BF-008 Cart | UC-006 | RM-008 ≤20 units per SKU and ≤50 distinct lines, revalidate eligibility | CA-008 20 units and 50 lines / add to existing or new SKU / reject both | orders | TU-008, TI-008, TS-008, TA-008
4 | BF-009 Promotions | UC-006 | RM-009 BigDecimal HT, tier first then best single saving P1 5% from 1000, P2 10% from 2500, P3 ELEC 8%, P4 GOLD or VIP 5%, P5 first 15% once | CA-009 Existing GOLD non-ELEC 3000 / quote / 210 then P2 279 leaves 2511 HT | pricing | TU-009, TI-009, TS-009, TA-009
4 | BF-010 Cap | UC-006 | RM-010 Tier + promo ≤20% initial HT, record choice, VAT, points and fees | CA-010 VIP first / P5 / cap total at 20% | pricing | TU-010, TI-010, TS-010, TA-010
4 | BF-011 Redemption | UC-006 | RM-011 100 points per 50 MAD in whole blocks ≤30% remaining due, debit immediately | CA-011 100 points and 200 MAD / two concurrent redemptions / one success | loyalty | TU-011, TI-011, TS-011, TA-011
5 | BF-012 Confirmation | UC-006 | RM-012 Active account and eligible lines, reserve all atomically, snapshot description, price, tax and discounts | CA-012 Last line unavailable / confirm / roll back earlier reservations and order | orders | TU-012, TI-012, TS-012, TA-012
5 | BF-013 Lifecycle | UC-007, UC-008 | RM-013 Authorized transitions only, cancellation before shipment reverses reservations, payment, earnings and delivery with audit | CA-013 Paid / cancel twice / reverse once, deny after shipment | orders | TU-013, TI-013, TS-013, TA-013
5 | BF-014 Methods | UC-007 | RM-014 CARTE and PAYPAL sandbox, PAIEMENT_LIVRAISON forbidden at TTC ≥5000 | CA-014 5000 TTC / choose cash / reject | payments | TU-014, TI-014, TS-014, TA-014
5 | BF-015 Failure | UC-007 | RM-015 Third consecutive failure causes PAIEMENT_REFUSE and releases reservations | CA-015 Two failures / third replayed / release once | payments | TU-015, TI-015, TS-015, TA-015
5 | BF-016 Billing | UC-007, UC-013 | RM-016 Valid order, verified unique callback, PDF invoice, refunds limited to original refundable amount | CA-016 Signed callback / duplicate / one capture, reject excess refund | payments | TU-016, TI-016, TS-016, TA-016
5 | BF-017 Earnings | UC-007 | RM-017 Immutable ledger, floor paid merchandise after discounts per 100 MAD excluding delivery, reverse on full cancellation or refund with zero floor | CA-017 250 MAD / earn two then spend one and refund / zero | loyalty | TU-017, TI-017, TS-017, TA-017
6 | BF-018 Shipping | UC-009 | RM-018 Sum kg × quantity, STANDARD 30 free at TTC ≥500, POINT_RELAIS 20 up to 30kg | CA-018 500 TTC 31kg / quote / free standard, deny relay | delivery | TU-018, TI-018, TS-018, TA-018
6 | BF-019 Express | UC-009 | RM-019 70 MAD only paid Rabat, Salé or Témara up to 20kg | CA-019 Paid Rabat 20kg / quote / allow, deny extra gram, unpaid or wrong city | delivery | TU-019, TI-019, TS-019, TA-019
6 | BF-020 Assignment | UC-009, UC-010 | RM-020 Per agent daily ≤25 stops and ≤100kg, record assigned agent progress and failures | CA-020 24 stops 99kg / race two 1kg jobs / accept one | delivery | TU-020, TI-020, TS-020, TA-020
7 | BF-021 Returns | UC-011, UC-012 | RM-021 Within 14 days of delivery, exclude ALIM, cumulative units ≤ purchased, refund only after validation | CA-021 Two delivered yesterday / request three or refund before approval / reject | returns | TU-021, TI-021, TS-021, TA-021
7 | BF-022 Complaints | UC-011, UC-012 | RM-022 Only authorized support can resolve EN_COURS, retain messages and history | CA-022 Investigation / customer resolves / deny, permit authorized agent | support | TU-022, TI-022, TS-022, TA-022
7 | BF-023 Notices | UC-011 | RM-023 Protect audit actor, resource, result, time, correlation and changes, exclude secrets | CA-023 Validated return / replay / one customer notice | audit | TU-023, TI-023, TS-023, TA-023
8 | BF-024 Reports | UC-014 | RM-024 Read-only authorized sales, customer, stock, delivery and support KPIs from actual data | CA-024 Filtered period / CSV / reconcile with events | analytics | TU-024, TI-024, TS-024, TA-024
9 | BF-025 Messaging | UC-006 | RM-025 Transactional outbox, idempotent consumers, retain atomic boundary | CA-025 Duplicate event / process twice / one effect | producers | TU-025, TI-025, TS-025, TA-025
10 | BF-026 Recovery | UC-015 | RM-026 Daily full backups, archived WAL, RPO ≤15 minutes, five-year audit retention | CA-026 Known checkpoint / restore separately / reconcile records and prove recovery point | operations | TU-026, TI-026, TS-026, TA-026

ENF-001 maps to BF-005/024 and load drills. ENF-002 maps to BF-023/026. ENF-003 covers BF-002/004/016/022. ENF-004 covers BF-006–021/025. ENF-005 and ENF-006 apply from BF-001.

## UC-006 • Passer une commande (TD1 UC01)

The customer wants to turn an eligible cart into a reserved order. After authentication, with an active account and nonempty cart, the customer selects an address and requests checkout. Validate limits and products, obtain a quote and eligible modes, present totals, then on explicit confirmation recheck the quote, lock stock, reserve and commit the snapshot. Return the order reference. Optional points require sufficient balance. On stale price request fresh consent. A duplicate key returns the original outcome. A failed line or persistence error leaves no partial confirmation. See CA-004 through CA-012 and CA-018/019.
