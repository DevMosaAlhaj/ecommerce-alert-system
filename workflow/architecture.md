# Architecture Diagram

## E-Commerce Real-Time Operations Alert System

```
┌──────────────────────┐
│   SHOPIFY STORE       │
│  Webhook Events:      │
│  • orders/create      │
│  • orders/updated     │
│  • products/update    │
│  • fulfillments/*     │
└──────────┬────────────┘
           │ POST
           ▼
┌───────────────────────────────────────────────────┐
│                  n8n PIPELINE                      │
│                                                    │
│  ┌──────────────┐                                 │
│  │ Webhook      │                                 │
│  │ Receiver     │                                 │
│  └──────┬───────┘                                 │
│         ▼                                         │
│  ┌──────────────┐                                 │
│  │ Event Router  │                                │
│  │ (by topic)   │                                 │
│  └──────┬───────┘                                 │
│    ┌────┼────┬────┬────┐                          │
│    ▼    ▼    ▼    ▼    ▼                          │
│ Order Prod  Pay  Ful  *                           │
│    │    │    │    │                               │
│    ▼    ▼    ▼    ▼                               │
│  EVALUATE EACH EVENT TYPE                         │
│  • Total > $200? → HIGH VALUE                     │
│  • Stock < 5? → STOCKOUT                          │
│  • Refund/void? → PAYMENT                         │
│  • Unfulfilled > 48h? → DELAY                     │
│  • Same IP 3x? → FRAUD                            │
│         │                                          │
│    ┌────┼────────┐                                 │
│    ▼    ▼        ▼                                 │
│ Normal High   Critical                            │
│ Slack  Slack+  Slack+                              │
│        DM     SMS                                  │
└───────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────┐
│  DELIVERY CHANNELS    │
│  • Slack channels     │
│  • Twilio SMS         │
│  • Alert history log  │
│  • Daily digest       │
└──────────────────────┘
```

## Data Flow Summary

| Event | Shopify Webhook | Evaluation | Priority | Channels |
|-------|----------------|------------|----------|----------|
| High-value order | `orders/create` | `total_price >= $200` | Normal | Slack `#orders` |
| Low stock | `products/update` | `inventory <= 5` | High/Critical | Slack `#inventory` + SMS if 0 |
| Payment failure | `orders/updated` | `financial_status = refunded/voided` | High | Slack `#payments` + SMS |
| Shipping delay | `fulfillments/*` | `order age > 48h` | High | Slack `#orders` |
| Fraud signal | `orders/create` | Same IP 3+ orders | Critical | Slack `#alerts-critical` + SMS |
| Daily digest | Cron 6PM daily | All events | Info | Slack `#orders` |
