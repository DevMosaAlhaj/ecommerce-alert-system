# E-Commerce Real-Time Operations Alert System

> Real-time monitoring and prioritized alerting for e-commerce operations using n8n, Shopify webhooks, Slack, and Twilio SMS.

## Overview

An n8n-powered alert system that watches critical e-commerce events and delivers instant, prioritized notifications to the right team members via Slack and SMS. Instead of discovering problems hours later by checking dashboards, the team gets immediate notifications.

### Features

- **High-value order alerts** — Order exceeds threshold → notify sales team with customer details
- **Stockout warnings** — Inventory drops below reorder level → alert purchasing team
- **Payment failure alerts** — Chargebacks, failed payments, refunds → notify finance (Slack + SMS)
- **Shipping delay detection** — Order unfulfilled after X hours → escalate to fulfillment
- **Fraud signals** — Multiple orders from same IP, unusual quantities → flag for review
- **Sales milestones** — Daily/weekly revenue targets hit → celebrate with team
- **Digest mode** — Non-urgent events consolidated into hourly/daily summaries

### Business Value

- Reduces stockout duration from hours to minutes
- High-value orders get same-day attention instead of next-day batching
- Payment failures resolved in 1-2 hours instead of 2-5 days
- Estimated revenue recovery: $500-2,000/month

## Architecture

```
┌──────────────────────┐
│   SHOPIFY STORE       │
│  Webhook Events:      │
│  • orders/create      │
│  • orders/updated     │
│  • products/update    │
│  • fulfillments/*     │
└──────────┬────────────┘
           ▼
┌───────────────────────────────────────────────────┐
│                  n8n PIPELINE                      │
│                                                    │
│  Webhook Router (by event type)                    │
│         │                                          │
│         ▼                                          │
│  ALERT EVALUATION                                  │
│  • Order total > $200? → HIGH VALUE                │
│  • Inventory < reorder? → STOCKOUT                 │
│  • Financial_status=failed? → PAYMENT              │
│  • Order age > 48h? → SHIPPING DELAY               │
│  • Same IP, 3+ orders? → FRAUD SIGNAL              │
│         │                                          │
│    ┌────┴────┬────────┐                            │
│    ▼         ▼        ▼                            │
│ Normal    High     Critical                        │
│ Slack     Slack+DM  Slack+SMS                      │
└───────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────┐
│  DELIVERY CHANNELS    │
│  Slack + SMS (Twilio)│
│  + Alert History Log  │
└──────────────────────┘
```

## Prerequisites

| Requirement | Purpose | Cost |
|------------|---------|------|
| n8n instance | Workflow engine | Free (self-hosted) or $20/mo |
| Shopify Partner account + Dev Store | Webhook source | Free |
| Slack workspace | Alert delivery | Free tier |
| Twilio account | SMS for critical alerts | Free trial |
| Google Sheets (optional) | Alert history log | Free |

## Setup

### 1. Shopify Setup
1. Create a Shopify Partner account and Development Store
2. Create a Custom App with permissions: `read_orders`, `read_products`, `read_fulfillments`
3. Register webhooks for: `orders/create`, `orders/updated`, `products/update`, `fulfillments/create`

### 2. Slack Setup
1. Create channels: `#orders`, `#inventory`, `#payments`, `#alerts-critical`
2. Create a Slack App with incoming webhooks enabled
3. Note webhook URLs for each channel

### 3. Twilio Setup
1. Create a Twilio account (free trial)
2. Note Account SID, Auth Token, and a phone number
3. Verify recipient phone numbers for trial mode

### 4. n8n Setup
1. Import `workflow/ecommerce-alert-system.json`
2. Configure credentials: Shopify API, Slack, Twilio
3. Update alert thresholds in the configuration node
4. Activate the workflow

### 5. Dashboard Setup
```bash
cd dashboard/
npm install
npm start
```

## Alert Rules Configuration

```json
{
  "high_value_order": { "threshold": 200, "channel": "#orders", "priority": "normal" },
  "stockout_warning": { "threshold": 5, "channel": "#inventory", "priority": "normal" },
  "payment_failure": { "channel": "#payments", "priority": "high", "sms": true },
  "shipping_delay": { "hours_threshold": 48, "channel": "#orders", "priority": "high" },
  "fraud_signal": { "channel": "#alerts-critical", "priority": "critical", "sms": true },
  "daily_revenue_target": { "target": 5000, "channel": "#orders", "priority": "normal" }
}
```

## Tech Stack

- **Workflow Engine:** n8n
- **E-Commerce:** Shopify Webhooks API
- **Notifications:** Slack API (Block Kit)
- **SMS:** Twilio API
- **Dashboard:** Angular 21 + Tailwind CSS

## Monetization

| Service | Price Range |
|---------|-------------|
| One-time setup | $300-800 |
| Multi-store package | $600-1,500 |
| Custom rule development | $100-300/rule |
| Monthly monitoring | $100-200/mo |

## License

MIT
