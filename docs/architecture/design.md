# ADR 002 • Accepted deployment path

One Java process and one PostgreSQL instance keep the Windows footprint small and preserve the shared commit boundary. Introduce packages by context as features land. Each exposes application interfaces and DTOs only. Domain aggregates enforce invariants, value objects carry currency and units, repository ports hide schema-specific adapters. Forbid cross-owner repositories, joins and table writes. Verify package dependencies in CI as packages appear.

```mermaid
flowchart LR
  Browser --> Next --> Spring --> PostgreSQL
  Spring --> Actuator
  subgraph Target
    Client --> Gateway --> IAM
    Gateway --> Core[Orders + Inventory] --> CoreDB
    Gateway --> Services[Other autonomous contexts] --> Stores[Private stores]
    Core --> Outbox --> RabbitMQ --> Services
    Services --> Tracing
    Core --> Tracing
  end
```

Extract read-oriented catalog or notifications first after contract tests. Use REST for synchronous decisions, centrally verified identity, correlation across traces, publisher confirmations and deduplicated inboxes. Scale consumers separately. Keep Orders and Inventory co-located unless a strict distributed transaction design is validated. A compensating saga changes the guarantee and needs explicit approval. Persist payment against an existing order and transition it through its interface within one transaction, then publish payment events to loyalty, delivery and audit. Reconcile provider outcomes after interruptions.

```mermaid
flowchart LR
  Customer --> Browse --> Catalog
  Customer --> Checkout --> Orders
  Staff --> Prepare --> Orders
  Manager --> Assign --> Delivery
  Agent --> Track --> Delivery
  Customer --> Return --> Support
  Support --> Returns --> Payments
  Accountant --> Payments
  Executive --> Analytics
  Admin --> Identity
```

```mermaid
sequenceDiagram
  Customer->>Orders: confirm(cart, key)
  Orders->>Customers: verify eligibility via IAM and arrears
  Orders->>Pricing: verify catalog snapshot, tier and loyalty
  rect rgb(226,239,255)
    Note over Orders,Inventory: One local transaction with final checks
    Orders->>Orders: claim key and persist draft
    Orders->>Inventory: lock stock in stable order and reserve all
    alt insufficient
      Inventory-->>Orders: conflict, roll back all writes
    else complete
      Orders->>Orders: save snapshots, confirm and append outbox
      Orders-->>Customer: committed reference
    end
  end
```

```mermaid
classDiagram
  Order "1" *-- "1..50" OrderLine
  OrderLine *-- Money
  OrderService ..> Order
  OrderService ..> InventoryPort
  InventoryPort <|.. InventoryService
  InventoryService ..> StockRepository
  Stock "1" *-- "*" Reservation
  StockRepository ..> Stock
```

Prepaid lifecycle proposal. Unlisted transitions are forbidden. Serialize cancellation and dispatch on order version. Cash exception awaits ADR 001.

```mermaid
stateDiagram-v2
  [*] --> BROUILLON
  BROUILLON --> CONFIRMEE : reserve all
  CONFIRMEE --> PAYEE : capture
  CONFIRMEE --> PAIEMENT_REFUSE : third failure / release
  PAYEE --> PREPAREE : verify quantities
  PREPAREE --> EXPEDIEE : dispatch
  EXPEDIEE --> LIVREE : proof
  LIVREE --> RETOURNEE : approved full return
  BROUILLON --> ANNULEE : discard
  CONFIRMEE --> ANNULEE : cancel / release
  PAYEE --> ANNULEE : cancel / reverse
  PREPAREE --> ANNULEE : cancel / reverse
```

```mermaid
stateDiagram-v2
  state Payment {
    Pending --> Captured : verified capture
    Pending --> Failed : third failure
    Captured --> Refunded : authorized full reversal
  }
  state Delivery {
    Scheduled --> Assigned : capacity held
    Assigned --> Shipped : dispatch
    Assigned --> Cancelled : order cancelled
    Scheduled --> Cancelled : order cancelled
    Shipped --> Delivered : proof
    Shipped --> FailedDelivery : report failure
  }
  state Complaint {
    OUVERTE --> EN_COURS : take case
    EN_COURS --> RESOLUE : support only / record notes
    RESOLUE --> FERMEE : close
  }
```
