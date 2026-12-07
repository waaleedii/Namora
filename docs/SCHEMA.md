# Database schema (ER)

```mermaid
erDiagram
  profiles ||--o| platform_admins : "may be"
  profiles ||--o{ merchant_members : joins
  merchants ||--o{ merchant_members : has
  merchants ||--o{ staff_invites : invites
  merchants ||--o| provider_accounts : connected
  merchants ||--o{ terminal_locations : has
  merchants ||--o{ payment_requests : creates
  merchants ||--o{ payments : receives
  merchants ||--o{ refunds : issues
  merchants ||--o{ payouts : mirrors
  merchants ||--o{ disputes : may_have
  payment_requests ||--o{ payments : "optional"
  payments ||--o{ refunds : "partial/full"
  payments ||--o{ receipt_log : sends
  payments ||--o| disputes : "may open"

  merchants {
    uuid id PK
    text business_name
    text country
    text default_currency
    provider_id provider
    merchant_status status
    boolean charges_enabled
    int application_fee_bps
  }

  payments {
    uuid id PK
    uuid merchant_id FK
    payment_channel channel
    bigint amount_minor
    payment_status status
    text provider_payment_id
    text receipt_token
  }

  payment_requests {
    uuid id PK
    text public_token
    bigint amount_minor
    request_status status
    timestamptz expires_at
  }

  payouts {
    uuid id PK
    text provider_payout_id
    bigint amount_minor
    text status
  }

  audit_log {
    bigint id PK
    text action
    uuid merchant_id
    jsonb summary
  }
```

Money columns are `bigint` minor units. The platform never stores PAN/CVC/bank credentials — only provider account ids and display mirrors (e.g. payout `bank_last4` from the provider).
