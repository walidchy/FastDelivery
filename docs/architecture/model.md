# Logical model and data dictionary

Planned storage per owner. All rows have id (UUID PK), created_at (timestamptz). Mutable rows add updated_at and version (nonnegative bigint for optimistic locking). Text required by default. ! unique, ? nullable, > indexed local UUID FK, @ indexed external UUID checked through owner API. Codes and statuses use the case file enums. m numeric(19,2) nonnegative MAD, r numeric(7,6) fraction [0,1], w numeric(12,3) positive kg, q positive integer, i nonnegative integer, s signed integer, u UUID, j JSONB, b boolean, d date, t timestamptz.

Owner | Entity | Attributes
---|---|---
identity | users | email!,password_hash,failed_at:t?,blocked_at:t?
identity | roles | code!,name
identity | permissions | code!,description
identity | user_roles | user_id>users,role_id>roles
identity | role_permissions | role_id>roles,permission_id>permissions
customers | customers | user_id@users!,first_name,last_name,phone,tier,status
customers | customer_addresses | customer_id>customers,city,street,postcode
customers | customer_classification_history | customer_id>customers,month:d,amount:m,tier
catalog | categories | code!,name
catalog | products | sku!,category_id>categories,name,description,price_ht:m,vat:r,weight_kg:w,status
catalog | product_images | product_id>products,url,position:i
inventory | warehouses | code!,name,address
inventory | inventory | warehouse_id>warehouses,product_id@products,recorded:i,reserved:i
inventory | stock_movements | stock_id>inventory,delta:s,reason,transfer_id:u?
inventory | stock_reservations | stock_id>inventory,line_id@order_items,quantity:q,status
orders | carts | customer_id@customers,status
orders | cart_items | cart_id>carts,product_id@products,quantity:q
orders | orders | customer_id@customers,key!,status,total_ttc:m,delivery_fee:m,address
orders | order_items | order_id>orders,product_id@products,description,quantity:q,price_ht:m,vat:r,discount:m
orders | order_status_history | order_id>orders,status,actor_id@users
pricing | promotions | code!,rate:r,enabled:b
pricing | promotion_usage | promotion_id>promotions,order_id@orders!,customer_id@customers,saving:m,reason
loyalty | loyalty_accounts | customer_id@customers!,balance:i
loyalty | loyalty_transactions | account_id>loyalty_accounts,order_id@orders?,delta:s,reason,event_key!,kind
payments | payments | order_id@orders,method,amount:m,status,key!
payments | payment_attempts | payment_id>payments,provider_event!,status
payments | refunds | payment_id>payments,amount:m,key!,reason
payments | invoices | payment_id>payments,number!,amount:m,status
delivery | delivery_agents | user_id@users!,name
delivery | pickup_points | code!,address
delivery | deliveries | order_id@orders,agent_id>delivery_agents?,pickup_id>pickup_points?,day:d,weight:w,mode,status
delivery | delivery_status_history | delivery_id>deliveries,status,reason
returns | returns | order_id@orders,status,reason
returns | return_items | return_id>returns,line_id@order_items,quantity:q,refund:m
support | complaints | customer_id@customers,order_id@orders?,reference!,agent_id@users?,category,status,resolution?
support | complaint_messages | complaint_id>complaints,author_id@users,body,attachment_key?
audit | notifications | recipient_id@users,event_key!,status,body
audit | audit_logs | actor_id@users?,operation,resource,result,correlation:u,changes:j
producer | outbox_events | aggregate_id:u,type,payload:j,published_at:t?

Unique pairs on both grant tables, stock per warehouse/product, reservations per stock/line, items per parent/product, classification per customer/month. Check reserved ≤ recorded and cart/order quantity ≤20. Lock parent for 50 lines, refund totals, return quantities and agent/day limits. Partial unique P5 per customer. Append-only history, ledger, movements and audit. Archive products by status. Index product category/price/SKU and normalized search, customer/time, agent/day and unpublished events. Outbox belongs to each producer. Analytics consumes projections only.

M1 physical schema consists of Flyway history and platform_installation (singleton boolean PK constrained true, installed_at timestamptz required, immutable). No business tables yet.

```mermaid
erDiagram
    users ||--o{ user_roles : user_id
    roles ||--o{ user_roles : role_id
    roles ||--o{ role_permissions : role_id
    permissions ||--o{ role_permissions : permission_id
    users ||..o| customers : user_id
    customers ||--o{ customer_addresses : customer_id
    customers ||--o{ customer_classification_history : customer_id
    categories ||--o{ products : category_id
    products ||--o{ product_images : product_id
    warehouses ||--o{ inventory : warehouse_id
    products ||..o{ inventory : product_id
    inventory ||--o{ stock_movements : stock_id
    inventory ||--o{ stock_reservations : stock_id
    order_items ||..o{ stock_reservations : line_id
    customers ||..o{ carts : customer_id
    carts ||--o{ cart_items : cart_id
    products ||..o{ cart_items : product_id
    customers ||..o{ orders : customer_id
    orders ||--o{ order_items : order_id
    products ||..o{ order_items : product_id
    orders ||--o{ order_status_history : order_id
    users ||..o{ order_status_history : actor_id
    promotions ||--o{ promotion_usage : promotion_id
    orders ||..o| promotion_usage : order_id
    customers ||..o{ promotion_usage : customer_id
    customers ||..o| loyalty_accounts : customer_id
    loyalty_accounts ||--o{ loyalty_transactions : account_id
    orders |o..o{ loyalty_transactions : order_id
    orders ||..o{ payments : order_id
    payments ||--o{ payment_attempts : payment_id
    payments ||--o{ refunds : payment_id
    payments ||--o{ invoices : payment_id
    users ||..o| delivery_agents : user_id
    orders ||..o{ deliveries : order_id
    delivery_agents |o--o{ deliveries : agent_id
    pickup_points |o--o{ deliveries : pickup_id
    deliveries ||--o{ delivery_status_history : delivery_id
    orders ||..o{ returns : order_id
    returns ||--o{ return_items : return_id
    order_items ||..o{ return_items : line_id
    customers ||..o{ complaints : customer_id
    orders |o..o{ complaints : order_id
    users |o..o{ complaints : agent_id
    complaints ||--o{ complaint_messages : complaint_id
    users ||..o{ complaint_messages : author_id
    users ||..o{ notifications : recipient_id
    users |o..o{ audit_logs : actor_id
    orders ||..o{ outbox_events : example
```
