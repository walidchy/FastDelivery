# FastDelivery — Full-Stack E-Commerce & Logistics Management Platform

## 1. Project mission

Act as a senior software architect, full-stack engineer, UI/UX designer, database architect, QA engineer and DevSecOps engineer.

Design and implement a complete, professional e-commerce and logistics management platform called **FastDelivery**.

The project is based on a real academic case study from the ENSIAS Master's module "Fondements du Génie Logiciel".

The objective is not to create a basic CRUD application or a generic e-commerce website. Build a realistic enterprise-level system that demonstrates:

- Software engineering principles.
- Requirements engineering.
- Domain-driven design.
- Microservices architecture.
- Complex business rules.
- Inventory and warehouse management.
- Transactional consistency.
- Payment processing.
- Logistics and delivery management.
- Customer loyalty and promotions.
- Role-based access control.
- Software testing and quality assurance.
- Cybersecurity.
- DevOps and observability.

The final application must be suitable for academic demonstrations, technical interviews and a professional developer portfolio.

## 2. Development environment and constraints

The development machine is a Windows laptop with:

- Intel Core i5 12th generation.
- 16 GB RAM.
- No powerful dedicated GPU.

Optimize the architecture and development workflow accordingly.

Do not introduce unnecessary infrastructure, paid services or heavyweight dependencies.

Provide a lightweight local development mode and an optional complete containerized environment.

Implement the project progressively. Every milestone must produce a working and testable application.

## 3. Technology stack

### Frontend

- Next.js with App Router.
- TypeScript in strict mode.
- Tailwind CSS.
- shadcn/ui.
- Lucide icons.
- Motion for subtle animations.
- TanStack Query for server-state management.
- React Hook Form and Zod.
- Recharts for analytics.
- Responsive layouts.
- Light and dark themes.
- French and English localization.

### Backend

- Java 21.
- Spring Boot.
- Spring Security.
- Spring Data JPA.
- Spring Validation.
- Spring Cloud Gateway when distributed deployment is introduced.
- OpenAPI and Swagger.
- Flyway database migrations.
- Maven.
- JUnit 5.
- Mockito.
- Testcontainers where appropriate.

Use mutually compatible stable dependency versions.

### Data and infrastructure

- PostgreSQL as the primary database.
- Redis for caching and rate limiting when justified.
- RabbitMQ for asynchronous domain events when distributed services are introduced.
- Docker and Docker Compose.
- GitHub Actions for CI.
- Spring Boot Actuator.
- Micrometer.
- Optional Prometheus and Grafana monitoring.

Do not introduce Kafka, Kubernetes, Elasticsearch or additional databases unless a demonstrated requirement justifies them.

## 4. Software engineering methodology

Follow a documented V-model-inspired development process, with incremental implementation milestones.

Before implementing business functionality, produce:

1. Project scope.
2. Stakeholder identification.
3. Functional requirements.
4. Non-functional requirements.
5. Business rules.
6. Use case specifications.
7. Acceptance criteria.
8. Architecture design.
9. Data models.
10. Test strategy.
11. Requirements traceability matrix.

Use unique identifiers:

- BF-XXX: functional requirements.
- ENF-XXX: non-functional requirements.
- RM-XXX: business rules.
- UC-XXX: use cases.
- CA-XXX: acceptance criteria.
- TU-XXX: unit tests.
- TI-XXX: integration tests.
- TS-XXX: system tests.
- TA-XXX: acceptance tests.

Every important business rule must be traceable to its implementation and automated tests.

Store the documentation inside a structured docs directory.

Use Mermaid or PlantUML for architecture diagrams, sequence diagrams, class diagrams, use case diagrams and state-transition diagrams.

Do not silently invent business rules when the academic specification is ambiguous. Record assumptions and unresolved decisions in architecture decision records.

## 5. Architecture

Design FastDelivery around autonomous business domains.

Use Domain-Driven Design concepts:

- Bounded contexts.
- Entities.
- Value objects.
- Aggregates.
- Domain services.
- Domain events.
- Repository interfaces.

Apply SOLID principles, high cohesion, low coupling, encapsulation and separation of concerns.

### Business domains

- Identity and Access Management.
- Customer Management.
- Product Catalog.
- Inventory and Warehouses.
- Order Management.
- Pricing and Promotions.
- Loyalty Management.
- Payment and Billing.
- Delivery Management.
- Returns Management.
- Customer Support.
- Audit and Notifications.

Each domain must own its data and business logic.

No domain should directly access another domain's database tables.

Communication must occur through explicit application interfaces, APIs or domain events.

### Progressive deployment

Start with a modular monolith organized around strict domain boundaries.

Once the core application is stable and tested, extract selected domains into independently deployable microservices.

The final target architecture should support:

- API Gateway.
- Independent services.
- Service-owned databases.
- Synchronous REST communication.
- Asynchronous messaging.
- Centralized authentication.
- Distributed tracing.
- Independent scaling.

The modular monolith is an implementation stage, not a replacement for the target microservices architecture.

### Transactional consistency

The original case study requires order confirmation and inventory reservation to happen atomically.

Initially implement this using a local database transaction while preserving domain interfaces.

Before extracting Orders and Inventory into separate services, explicitly resolve the strict atomicity requirement.

Do not claim that a Saga provides strict distributed atomicity.

If using eventual consistency and compensating transactions, document the difference and obtain approval before changing the original business requirement.

Implement idempotency, transactional outbox and reliable event processing where applicable.

## 6. User roles and permissions

Implement granular role-based access control.

### Customer

- Register and authenticate.
- Manage profile and addresses.
- Browse products.
- Manage shopping cart.
- Place orders.
- Make payments.
- Track deliveries.
- View invoices.
- View loyalty points.
- Cancel eligible orders.
- Request returns.
- Submit complaints.

### Administrator

- Manage users.
- Manage roles and permissions.
- Configure platform settings.
- View audit logs.
- Monitor system activity.
- Manage operational configurations.

### Commercial Manager

- Manage products and categories.
- Manage product prices.
- View and manage promotion availability.
- Analyze sales.
- Analyze customer segmentation.

### Inventory Manager

- Manage warehouses.
- Manage stock levels.
- Monitor reservations.
- Record stock movements.
- Transfer products between warehouses.
- Monitor low-stock alerts.

### Order Preparation Staff

- View confirmed orders eligible for preparation.
- Prepare orders.
- Verify quantities.
- Update preparation status.

### Delivery Manager

- Manage delivery personnel.
- Assign deliveries.
- Monitor daily delivery capacity.
- Manage delivery statuses.
- View delivery performance.

### Delivery Agent

- View assigned deliveries.
- Update delivery progress.
- Confirm successful delivery.
- Report failed deliveries.

### Customer Support Agent

- Manage complaints.
- Review return requests.
- Validate or reject returns.
- Resolve customer issues.

### Accountant

- Consult payments.
- Consult invoices.
- Monitor unpaid invoices.
- Manage authorized refunds.
- Export financial reports.

### Executive Manager

- Access read-only business dashboards.
- Monitor KPIs.
- Analyze revenue, orders, customers and logistics performance.

Enforce authorization on the backend, not only through frontend route protection.

## 7. Customer management

Each customer must have:

- Unique identifier.
- First name and last name.
- Email.
- Phone number.
- Addresses.
- Registration date.
- Customer type.
- Account status.
- Purchase history.
- Loyalty account.

### Customer classification

Determine customer type using purchases during the previous 12 months.

| Type | Purchase amount | Discount |
|---|---|---|
| STANDARD | Less than 5,000 MAD | 0% |
| SILVER | 5,000 to less than 15,000 MAD | 3% |
| GOLD | 15,000 to less than 30,000 MAD | 7% |
| VIP | At least 30,000 MAD | 10% |

Recalculate customer classifications automatically at the end of each month.

Implement a scheduled background job.

Record classification history.

Document how refunds and cancellations affect eligible purchase amounts.

### Account status

- ACTIF: usable account.
- SUSPENDU: more than three unpaid invoices.
- BLOQUE: five failed login attempts within less than ten minutes.

Suspended or blocked customers cannot place new orders.

Customer type and account status must remain independent.

Provide secure account recovery and authorized administrative unlocking.

Document the precedence rules when multiple account restrictions apply.

## 8. Product catalog

Each product must contain:

- Unique product reference or SKU.
- Name.
- Description.
- Category.
- Price excluding tax.
- VAT rate.
- Weight.
- Images.
- Status.
- Creation and modification dates.

### Categories

- ALIM: food.
- ELEC: electronics.
- MAISON: home.
- AUTRE: other.

### Product statuses

- ACTIF.
- RUPTURE.
- ARRETE.

Discontinued products cannot be ordered.

Implement:

- Product search.
- Category filtering.
- Price filtering.
- Sorting.
- Pagination.
- Product details.
- Product image management.
- Stock availability display.
- Product management dashboard.

Use database indexes and efficient queries.

Avoid N+1 queries.

## 9. Inventory and warehouse management

Support multiple warehouses.

Each product-warehouse combination must maintain:

- Product identifier.
- Warehouse identifier.
- Recorded available quantity.
- Reserved quantity.
- Actual sellable quantity.
- Last update date.
- Version for concurrency control.

The original case study defines:

Actual sellable stock = Recorded available quantity - Reserved quantity.

Example:

- Recorded quantity: 100.
- Reserved quantity: 30.
- Actual sellable quantity: 70.

### Inventory functionality

- Stock entries.
- Stock exits.
- Reservations.
- Reservation releases.
- Warehouse transfers.
- Inventory adjustments.
- Stock movement history.
- Low-stock notifications.
- Inventory analytics.

### Integrity rules

- Stock cannot become negative.
- Reserved quantity cannot exceed recorded quantity.
- Every reservation must reference a valid order.
- A reservation must not be processed twice.
- Stock must be reserved for every order line before confirmation.
- Concurrent orders must never oversell the same inventory.

Use database transactions, appropriate locking strategies and concurrency tests.

Do not rely exclusively on frontend stock validation.

Define and document the warehouse allocation strategy when multiple warehouses contain the same product.

## 10. Shopping cart and order management

Implement a complete shopping cart experience.

### Order rules

- Maximum 20 units of the same product per order.
- Maximum 50 distinct product lines per order.
- All products must be eligible for purchase.
- All quantities must be available.
- The customer account must be active.
- Confirmation and stock reservation must satisfy the atomicity requirement.

Store price snapshots, VAT rates, discount information and product descriptions needed for historical order accuracy.

Changing a product's price must not modify historical orders.

### Order statuses

- BROUILLON.
- CONFIRMEE.
- PAYEE.
- PREPAREE.
- EXPEDIEE.
- LIVREE.
- ANNULEE.
- RETOURNEE.
- PAIEMENT_REFUSE.

Implement an explicit state machine.

Prevent unauthorized or invalid state transitions.

The customer may cancel an order only before shipment.

A delivered order cannot be directly cancelled.

### Cancellation process

When an eligible order is cancelled:

- Release remaining stock reservations.
- Refund completed payments when necessary.
- Remove loyalty points earned from the order.
- Cancel the associated delivery.
- Record the operation in the audit log.

Define the restoration policy for previously redeemed loyalty points as an explicit business decision.

## 11. Pricing and promotion engine

Create a dedicated pricing engine.

Use BigDecimal for monetary calculations.

Never use floating-point arithmetic for financial calculations.

### Customer discount

Apply the discount associated with the customer's classification.

### Available promotions

| Code | Eligibility | Discount |
|---|---|---|
| P1 | Order HT at least 1,000 MAD | 5% |
| P2 | Order HT at least 2,500 MAD | 10% |
| P3 | Electronics category | 8% |
| P4 | GOLD or VIP customer | 5% |
| P5 | First order | 15% |

### Promotion rules

- Exactly one promotion may be applied per order.
- Automatically select the promotion producing the highest monetary reduction.
- P5 can only be used once per customer.
- Apply customer discount before promotional discount.
- Combined customer and promotional discounts cannot exceed 20% of the initial HT order amount.
- Record which promotion was selected and why.

Explicitly document:

- Promotion eligibility calculation base.
- Promotion calculation base.
- Mixed-category treatment for P3.
- Equal-discount tie-breaking.
- Monetary rounding.
- VAT allocation across discounted order lines.
- First-order promotion behavior after cancellation.

Use configurable policies where ambiguity exists.

Do not silently treat unresolved assumptions as official academic requirements.

### Example

For an existing GOLD customer with a 3,000 MAD HT order:

- Customer discount: 210 MAD.
- Intermediate amount: 2,790 MAD.
- P2 promotion: 279 MAD, assuming sequential percentage application.
- Total discount: 489 MAD.
- Final HT amount: 2,511 MAD.

Expose a pricing breakdown showing:

- Initial HT amount.
- Customer discount.
- Selected promotion.
- Promotional discount.
- Loyalty discount.
- VAT.
- Delivery fees.
- Final payable amount.

## 12. Loyalty management

Implement a points-based loyalty system.

### Earning points

Award one point for each complete 100 MAD actually paid.

Exclude delivery fees.

Calculate points after applicable discounts.

Examples:

- 90 MAD = 0 points.
- 100 MAD = 1 point.
- 250 MAD = 2 points.
- 1,250 MAD = 12 points.

### Redeeming points

- 100 points provide a 50 MAD discount.
- Points must be redeemed in multiples of 100.
- The discount cannot exceed 30% of the remaining payable amount.
- The customer must have enough points.
- Redeemed points must be immediately deducted.

### Reversal

If an order that generated points is fully cancelled or refunded, remove the corresponding earned points.

The balance must never become negative.

Use an immutable loyalty transaction ledger containing:

- Earned points.
- Redeemed points.
- Reversed points.
- Administrative adjustments.
- Associated order.
- Timestamp.
- Reason.

Protect the ledger against duplicate events and concurrent redemption.

## 13. Payments and invoicing

Support:

- CARTE.
- PAYPAL.
- PAIEMENT_LIVRAISON.

Use sandbox integrations or realistic mock payment providers.

Do not process real money or store real card numbers.

### Payment rules

- Cash on delivery is forbidden for orders with a TTC amount of at least 5,000 MAD.
- After three consecutive failed payment attempts, set the order status to PAIEMENT_REFUSE.
- Release stock reservations after the final payment failure.
- Every payment must reference a valid order.
- Duplicate payment callbacks must not create duplicate payments.
- Refunds must reference original transactions.
- Refund amounts cannot exceed the refundable amount.

Implement:

- Payment attempts.
- Payment history.
- Payment provider abstraction.
- Webhook verification.
- Idempotency keys.
- Refund management.
- Invoice generation.
- Downloadable PDF invoices.
- Payment reconciliation.

Resolve the academic specification's conflict between the PAYEE-before-PREPAREE lifecycle and cash-on-delivery orders.

Document an approved alternative lifecycle rather than silently bypassing the payment rules.

## 14. Delivery management

Support three delivery modes.

### STANDARD

- Cost: 30 MAD.
- Free for orders with TTC amount of at least 500 MAD.

### EXPRESS

- Cost: 70 MAD.
- Available only in Rabat, Salé and Témara.
- Total weight must not exceed 20 kg.
- Payment must be confirmed.

### POINT_RELAIS

- Cost: 20 MAD.
- Total weight must not exceed 30 kg.

Calculate total order weight using product weight multiplied by ordered quantity.

### Delivery agent capacity

A delivery agent can handle:

- Maximum 25 deliveries per day.
- Maximum 100 kg per day.

Both constraints must be respected before assigning a new delivery.

Implement:

- Delivery scheduling.
- Delivery assignment.
- Daily capacity calculation.
- Delivery tracking timeline.
- Delivery status history.
- Failed delivery reporting.
- Delivery performance dashboard.
- Pickup-point management.
- Address management.

Prevent concurrent assignments from exceeding a delivery agent's capacity.

Use simulated tracking data for demonstrations. Do not claim that simulated tracking represents real GPS locations.

## 15. Returns and refunds

Customers can request a return within 14 days after delivery.

Food products belonging to the ALIM category cannot be returned.

Refunds are issued only after return validation.

Implement:

- Return requests.
- Return reasons.
- Product selection.
- Quantity selection.
- Return eligibility validation.
- Approval and rejection workflow.
- Refund processing.
- Return history.
- Customer notifications.

Propose and document a policy for partial returns, inventory restocking and proportional discount allocation.

Prevent returning more units than originally purchased.

## 16. Customer support

Support the following complaint categories:

- RETARD.
- PRODUIT_ENDOMMAGE.
- MAUVAIS_PRODUIT.
- LIVRAISON_ECHOUEE.
- PAIEMENT.

Complaint statuses:

- OUVERTE.
- EN_COURS.
- RESOLUE.
- FERMEE.

Only authorized customer support agents can transition a complaint from EN_COURS to RESOLUE.

Implement:

- Ticket creation.
- Ticket reference numbers.
- Customer and staff messages.
- Complaint history.
- Staff assignment.
- Attachments with secure file validation.
- Resolution notes.
- Search and filtering.
- Support performance analytics.

## 17. UI/UX requirements

Create a polished, professional visual identity.

The application must not look like a generic AI-generated dashboard.

Use a consistent design system with:

- Deep navy or charcoal.
- Refined blue accents.
- A restrained orange accent for logistics.
- Neutral backgrounds.
- Professional typography.
- Consistent spacing.
- Accessible contrast.
- Clear visual hierarchy.

Avoid excessive gradients, unnecessary glassmorphism, giant headings, repetitive cards and meaningless animations.

### Public storefront

Create:

- Professional landing page.
- Product catalog.
- Category pages.
- Product detail pages.
- Shopping cart.
- Multi-step checkout.
- Order confirmation page.
- Authentication pages.
- Contact and support pages.

The homepage should communicate the FastDelivery identity through realistic product imagery, logistics-related visuals and purposeful animations.

### Customer dashboard

Include:

- Overview.
- Recent orders.
- Order tracking.
- Loyalty balance.
- Customer membership level.
- Invoices.
- Addresses.
- Returns.
- Complaints.
- Account settings.

### Staff dashboard

Create role-specific workspaces rather than showing every employee the same dashboard.

Include:

- Responsive sidebar.
- Breadcrumbs.
- Global search.
- Notification center.
- Advanced data tables.
- Filters.
- Sorting.
- Pagination.
- Bulk actions where safe.
- Status indicators.
- Confirmation dialogs.
- Accessible forms.

### Interaction quality

Implement:

- Loading skeletons.
- Empty states.
- Error states.
- Success feedback.
- Toast notifications.
- Custom 404 and 500 pages.
- Mobile navigation.
- Keyboard accessibility.
- Reduced-motion support.
- Responsive charts and tables.

Every button and interaction must work.

Do not create placeholder functionality disguised as completed features.

## 18. Business intelligence and analytics

Create an executive dashboard using real application data.

### Sales KPIs

- Total revenue.
- Number of orders.
- Average order value.
- Revenue growth.
- Cancellation rate.
- Refund rate.
- Revenue by category.

### Customer KPIs

- Total customers.
- Active customers.
- Customer distribution by classification.
- Repeat purchase rate.
- New customer registrations.
- Loyalty points earned and redeemed.

### Inventory KPIs

- Total stock.
- Reserved stock.
- Sellable stock.
- Out-of-stock products.
- Low-stock products.
- Warehouse utilization.

### Delivery KPIs

- Total deliveries.
- Successful deliveries.
- Failed deliveries.
- Average delivery duration.
- Delivery success rate.
- Delivery agent utilization.

### Support KPIs

- Open complaints.
- Resolved complaints.
- Average resolution time.
- Complaint distribution by category.

Support date filters, category filters and relevant CSV exports.

Define every KPI formula and avoid presenting fabricated metrics.

## 19. Database design

Produce a complete entity relationship model and data dictionary.

Include at minimum:

- users
- roles
- permissions
- user_roles
- role_permissions
- customers
- customer_addresses
- customer_classification_history
- categories
- products
- product_images
- warehouses
- inventory
- stock_movements
- stock_reservations
- carts
- cart_items
- orders
- order_items
- order_status_history
- promotions
- promotion_usage
- loyalty_accounts
- loyalty_transactions
- payments
- payment_attempts
- refunds
- invoices
- delivery_agents
- deliveries
- delivery_status_history
- pickup_points
- returns
- return_items
- complaints
- complaint_messages
- notifications
- audit_logs
- outbox_events

This is a logical entity list, not permission to place every entity in one shared database in the final distributed architecture.

Use:

- Primary keys.
- Foreign keys within domain boundaries.
- Unique constraints.
- CHECK constraints.
- Appropriate indexes.
- Optimistic locking where appropriate.
- Created and updated timestamps.
- Versioned migrations.

Use soft deletion only where appropriate.

Preserve financial and audit history.

## 20. API design

Implement versioned REST APIs.

Example routes:

- /api/v1/auth
- /api/v1/customers
- /api/v1/products
- /api/v1/categories
- /api/v1/warehouses
- /api/v1/inventory
- /api/v1/cart
- /api/v1/orders
- /api/v1/pricing
- /api/v1/promotions
- /api/v1/loyalty
- /api/v1/payments
- /api/v1/invoices
- /api/v1/deliveries
- /api/v1/returns
- /api/v1/complaints
- /api/v1/analytics
- /api/v1/audit

Use consistent request and response contracts.

Implement:

- DTO validation.
- Standard HTTP status codes.
- RFC 9457 Problem Details for errors.
- Pagination metadata.
- Search and filtering.
- API documentation.
- Authorization.
- Idempotency for sensitive operations.
- Correlation identifiers.

Never expose internal persistence entities directly through public APIs.

## 21. Cybersecurity

Follow OWASP security recommendations.

Protect against:

- SQL injection.
- XSS.
- CSRF.
- Broken access control.
- IDOR.
- Authentication bypass.
- Brute-force attacks.
- Mass assignment.
- Insecure file uploads.
- Sensitive data exposure.
- Payment webhook forgery.
- Replay attacks.
- Excessive API requests.

Implement:

- Argon2id or appropriately configured BCrypt password hashing.
- Secure authentication.
- Short-lived access tokens and secure refresh-token rotation if token-based authentication is selected.
- Secure cookie handling where applicable.
- Strict CORS configuration.
- Rate limiting.
- Input validation.
- Security headers.
- Secret management.
- Environment variables.
- Audit logging.
- Backend permission checks.
- Secure production TLS configuration.

Never commit credentials, API keys, real payment information or secrets.

Include .env.example files with safe placeholders.

## 22. Non-functional requirements

The academic case study requires:

- Capacity for at least 100,000 customers.
- Support for 500 simultaneous users.
- Daily full database backups.
- Recovery point objective of no more than 15 minutes.
- Passwords that cannot be recovered from database contents.
- Protected communications.
- Consistent inventory and order transactions.
- Consistent payment and order records.
- Fast product search.
- Desktop, tablet and smartphone compatibility.
- Audit retention for five years.
- Continuous service availability.
- Scalability.

Use PostgreSQL WAL archiving and point-in-time recovery planning to address the 15-minute RPO requirement.

Define measurable performance targets and distinguish proposed targets from confirmed academic requirements.

Provide load-testing scripts using k6 or an equivalent lightweight tool.

Do not claim that the system supports 500 concurrent users unless appropriate load tests demonstrate it.

Document the difference between local development performance and production deployment capacity.

## 23. Software testing

Implement all four levels of testing from the V-model.

### Unit tests

Test individual business functions:

- Customer classification boundaries.
- Customer discounts.
- Promotion selection.
- Discount cap.
- Loyalty point calculation.
- Loyalty redemption limits.
- Stock calculation.
- Delivery fees.
- Delivery weight.
- Delivery agent capacity.
- Order state transitions.

### Integration tests

Test interactions between domains:

- Orders and inventory.
- Payments and orders.
- Payments and loyalty.
- Returns and refunds.
- Cancellation and stock release.
- Delivery assignment and capacity.
- Authentication and permissions.

### System tests

Test complete application workflows:

- Registration to successful delivery.
- Product purchase with loyalty points.
- Payment failure and stock release.
- Order cancellation.
- Return and refund.
- Complaint resolution.
- Backup and restoration.
- Load and performance behavior.

### Acceptance tests

Translate every critical business rule into Given/When/Then acceptance tests.

### Concurrency tests

Test scenarios such as:

- Two customers ordering the last product.
- Duplicate payment webhooks.
- Concurrent loyalty point redemption.
- Concurrent delivery assignments.
- Multiple cancellation requests.
- Duplicate asynchronous events.

Use Playwright for critical browser-based end-to-end tests.

Do not weaken or remove tests to make builds pass.

## 24. Audit and observability

Record important employee and system operations.

Audit records should contain:

- Actor identifier.
- Operation.
- Affected resource.
- Timestamp.
- Result.
- Correlation identifier.
- Relevant before and after values, excluding secrets.

Protect audit logs against unauthorized modification.

Implement:

- Structured application logs.
- Health endpoints.
- Database health checks.
- Request latency metrics.
- Error rate metrics.
- Failed payment monitoring.
- Failed authentication monitoring.
- Inventory consistency alerts.
- Background job monitoring.

Provide an administrator system-health dashboard.

Do not expose sensitive operational details publicly.

## 25. DevOps and deployment

Create:

- Development environment configuration.
- Dockerfiles.
- Docker Compose configuration.
- GitHub Actions workflows.
- Automated backend tests.
- Automated frontend tests.
- Linting and type checking.
- Production build validation.
- Dependency vulnerability scanning.
- Secret scanning.
- Database migration validation.

Use optional Compose profiles for monitoring and messaging infrastructure.

Avoid forcing the developer to run all services simultaneously.

Provide Windows-compatible scripts:

- Start-FastDelivery.bat
- Stop-FastDelivery.bat

The startup script should check prerequisites, start the required components and display the application URLs.

Do not automatically delete databases, volumes or existing data.

Document all commands in the README.

## 26. Demonstration data

Create deterministic seed data for development and academic demonstrations.

Include:

- Customers across all four classifications.
- Active, suspended and blocked customers.
- Products across all categories.
- Multiple warehouses.
- Different inventory levels.
- Orders in different lifecycle states.
- Successful and failed payments.
- Loyalty transactions.
- Delivery agents with different capacities.
- Return requests.
- Customer complaints.
- Staff accounts with different roles.
- Historical data for analytics.

Use realistic Moroccan names, addresses and MAD currency while keeping all personal data fictional.

Clearly distinguish demo data from production data.

Provide development-only demo credentials.

## 27. Project structure

Use a clean monorepo.

Suggested structure:

```text
FastDelivery/
  apps/
    web/
  backend/
    application/
    domains/
      identity/
      customers/
      catalog/
      inventory/
      orders/
      pricing/
      loyalty/
      payments/
      delivery/
      returns/
      support/
      audit/
  services/
  infrastructure/
    docker/
    monitoring/
  docs/
    requirements/
    architecture/
    diagrams/
    decisions/
    testing/
  tests/
    e2e/
    performance/
  scripts/
  .github/
    workflows/
  README.md
  .gitignore
  .env.example
```

Adapt the physical structure to the chosen Maven module strategy.

Do not create empty modules or unused files simply to make the project appear complex.

## 28. Implementation roadmap

### Milestone 1 — Analysis and foundation

- Analyze the academic specification.
- Identify ambiguities.
- Create requirements and traceability documents.
- Produce initial architecture diagrams.
- Initialize the repository.
- Configure frontend and backend.
- Configure PostgreSQL.
- Implement database migrations.
- Establish the design system.
- Create health checks.
- Create a working local startup workflow.

### Milestone 2 — Authentication and customers

- Authentication.
- Authorization.
- User management.
- Customer management.
- Customer classification.
- Account status management.
- Role-specific dashboards.

### Milestone 3 — Catalog and inventory

- Product catalog.
- Product management.
- Warehouse management.
- Inventory movements.
- Stock reservations.
- Concurrency protection.

### Milestone 4 — Shopping and pricing

- Shopping cart.
- Checkout.
- Pricing engine.
- Customer discounts.
- Promotion selection.
- Loyalty management.

### Milestone 5 — Orders and payments

- Order lifecycle.
- Atomic confirmation.
- Payment providers.
- Payment failure handling.
- Invoices.
- Cancellation and refunds.

### Milestone 6 — Logistics

- Delivery modes.
- Delivery fee calculations.
- Delivery agent management.
- Assignment rules.
- Capacity management.
- Delivery tracking.

### Milestone 7 — Customer support

- Returns.
- Refund workflows.
- Complaints.
- Notifications.
- Support dashboard.

### Milestone 8 — Analytics

- Executive dashboard.
- Sales analytics.
- Customer analytics.
- Inventory analytics.
- Logistics analytics.
- Financial reporting.

### Milestone 9 — Distributed architecture

- Review domain boundaries.
- Extract selected independent services.
- Introduce API Gateway.
- Introduce asynchronous messaging.
- Implement service-owned data storage.
- Add idempotency and transactional outbox.
- Resolve distributed consistency requirements.
- Verify all existing business workflows.

### Milestone 10 — Quality and security

- Complete automated testing.
- Concurrency testing.
- Performance testing.
- Security review.
- Accessibility review.
- Backup and restoration validation.
- Fix defects.

### Milestone 11 — Final polish

- Refine all interfaces.
- Verify responsive layouts.
- Improve loading and error states.
- Remove unused code and dependencies.
- Finalize documentation.
- Generate architecture diagrams.
- Capture portfolio screenshots.
- Prepare academic demonstration scenarios.
- Produce a final implementation report.

## 29. Definition of done

A feature is complete only when:

- Its requirements are documented.
- Its backend implementation works.
- Its frontend implementation works.
- Its business rules are enforced.
- Authorization is enforced.
- Error cases are handled.
- Automated tests pass.
- Its database changes are migrated.
- Its documentation is updated.
- Its acceptance criteria are satisfied.

Never mark a feature as completed if it contains only mock UI, placeholder endpoints or unfinished business logic.

## 30. Agent working instructions

Before modifying files, inspect the existing repository and environment.

Preserve working functionality.

Do not overwrite user changes or delete existing data.

Work milestone by milestone.

For every milestone:

1. Explain the implementation plan.
2. Identify affected files and components.
3. Implement the functionality.
4. Run relevant tests.
5. Verify the application builds.
6. Fix discovered errors.
7. Update documentation and traceability.
8. Report completed, partial and missing features.
9. Provide exact commands for running and testing the milestone.

Maintain a progress document containing:

- Completed milestones.
- Current milestone.
- Remaining work.
- Known defects.
- Technical debt.
- Architectural decisions.
- Test results.

Never fabricate test results, benchmark results or feature completion.

Avoid unnecessary files, excessive abstractions and duplicated code.

Prefer maintainable production-quality implementations over artificial complexity.

Make reasonable reversible technical decisions autonomously, but request clarification before destructive operations or changes to confirmed business requirements.

Start with Milestone 1.

First, analyze the complete specification, create the architecture and requirements documentation, establish the project foundation, and deliver a working frontend, backend and PostgreSQL connection.

Do not attempt to implement the entire platform in one enormous unverified change.