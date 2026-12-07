-- Namora initial schema (Phase 2)
create extension if not exists pgcrypto;

create type merchant_status as enum (
  'not_started',
  'in_progress',
  'restricted',
  'active',
  'disabled',
  'suspended'
);
create type member_role as enum ('owner', 'staff');
create type payment_channel as enum ('tap_to_pay', 'payment_link', 'pay_page');
create type payment_status as enum (
  'requires_payment',
  'processing',
  'succeeded',
  'failed',
  'canceled',
  'refunded',
  'partially_refunded',
  'disputed'
);
create type request_status as enum (
  'pending',
  'viewed',
  'paid',
  'expired',
  'cancelled',
  'failed'
);
create type refund_status as enum ('pending', 'succeeded', 'failed', 'canceled');
create type provider_id as enum (
  'stripe_connect_au',
  'safepay_pk',
  'payfast_pk',
  'jazzcash_pk',
  'raast_pk'
);

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  locale text not null default 'en',
  created_at timestamptz not null default now()
);

create table platform_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table merchants (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  abn text,
  country text not null default 'AU' check (country in ('AU', 'PK')),
  default_currency text not null default 'AUD' check (default_currency in ('AUD', 'PKR')),
  timezone text not null default 'Australia/Melbourne',
  provider provider_id not null default 'stripe_connect_au',
  status merchant_status not null default 'not_started',
  charges_enabled boolean not null default false,
  payouts_enabled boolean not null default false,
  application_fee_bps integer not null default 0 check (application_fee_bps between 0 and 1000),
  application_fee_fixed_minor integer not null default 0 check (application_fee_fixed_minor >= 0),
  max_link_amount_minor bigint not null default 500000,
  staff_refund_limit_minor bigint not null default 0,
  settings jsonb not null default '{}'::jsonb,
  suspended_by_admin boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table merchant_members (
  merchant_id uuid not null references merchants (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role member_role not null default 'staff',
  created_at timestamptz not null default now(),
  primary key (merchant_id, user_id)
);
create index merchant_members_user_id_idx on merchant_members (user_id);

create table staff_invites (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants (id) on delete cascade,
  email text not null,
  role member_role not null default 'staff',
  token_hash text not null,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

-- Provider identifiers only. No identity documents, bank details, or card data.
create table provider_accounts (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants (id) on delete cascade,
  provider provider_id not null,
  provider_account_id text not null,
  requirements_due text[] not null default '{}',
  disabled_reason text,
  details_submitted boolean not null default false,
  last_synced_at timestamptz,
  wallet_domain_registered boolean not null default false,
  created_at timestamptz not null default now(),
  unique (provider, provider_account_id),
  unique (merchant_id, provider)
);

create table terminal_locations (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants (id) on delete cascade,
  provider_location_id text not null,
  display_name text not null,
  address jsonb not null,
  created_at timestamptz not null default now(),
  unique (merchant_id, provider_location_id)
);

create table payment_requests (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants (id) on delete cascade,
  created_by uuid references auth.users (id),
  public_token text not null unique,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null check (currency in ('AUD', 'PKR')),
  description text,
  reference text,
  customer_name text,
  customer_phone text,
  customer_email text,
  single_use boolean not null default true,
  status request_status not null default 'pending',
  provider_ref text,
  provider_url text,
  expires_at timestamptz not null,
  viewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index payment_requests_merchant_created_idx on payment_requests (merchant_id, created_at desc);

create table payments (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants (id) on delete cascade,
  payment_request_id uuid references payment_requests (id) on delete set null,
  channel payment_channel not null,
  provider provider_id not null,
  provider_payment_id text not null,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null check (currency in ('AUD', 'PKR')),
  application_fee_minor bigint not null default 0,
  provider_fee_minor bigint,
  net_minor bigint,
  status payment_status not null default 'requires_payment',
  failure_code text,
  card_brand text,
  card_last4 text check (card_last4 ~ '^[0-9]{4}$'),
  wallet_type text,
  refunded_minor bigint not null default 0,
  receipt_token text not null unique default encode(gen_random_bytes(18), 'hex'),
  receipt_number text,
  customer_email text,
  reference text,
  description text,
  created_by uuid references auth.users (id),
  succeeded_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, provider_payment_id)
);
create index payments_merchant_created_idx on payments (merchant_id, created_at desc);
create index payments_merchant_status_idx on payments (merchant_id, status);

create table refunds (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants (id) on delete cascade,
  payment_id uuid not null references payments (id) on delete cascade,
  provider_refund_id text,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null,
  reason text,
  status refund_status not null default 'pending',
  idempotency_key text not null unique,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);
create index refunds_payment_id_idx on refunds (payment_id);

-- Read-only mirror of provider payouts, for display only.
create table payouts (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants (id) on delete cascade,
  provider provider_id not null,
  provider_payout_id text not null,
  amount_minor bigint not null,
  currency text not null,
  status text not null,
  arrival_date date,
  bank_last4 text,
  failure_reason text,
  created_at timestamptz not null default now(),
  unique (provider, provider_payout_id)
);
create index payouts_merchant_created_idx on payouts (merchant_id, created_at desc);

create table disputes (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants (id) on delete cascade,
  payment_id uuid references payments (id) on delete set null,
  provider_dispute_id text not null unique,
  amount_minor bigint not null,
  currency text not null,
  status text not null,
  reason text,
  evidence_due_by timestamptz,
  created_at timestamptz not null default now()
);

create table receipt_log (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants (id) on delete cascade,
  payment_id uuid not null references payments (id) on delete cascade,
  channel text not null check (channel in ('email', 'sms', 'whatsapp', 'link')),
  recipient text,
  status text not null,
  provider_message_id text,
  created_at timestamptz not null default now()
);

create table webhook_events (
  id text primary key,
  provider provider_id not null,
  event_type text not null,
  connected_account_id text,
  payload jsonb not null,
  status text not null default 'received' check (
    status in ('received', 'processed', 'failed', 'ignored')
  ),
  error text,
  attempts integer not null default 0,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

create table audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_user_id uuid,
  actor_role text,
  merchant_id uuid,
  action text not null,
  entity_type text,
  entity_id text,
  summary jsonb,
  ip inet,
  user_agent text,
  request_id text
);
create index audit_log_merchant_at_idx on audit_log (merchant_id, at desc);

create table rate_limits (
  key text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (key, window_start)
);

create table app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- updated_at trigger
create or replace function set_merchants_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger merchants_set_updated_at
before update on merchants
for each row
execute function set_merchants_updated_at();

-- Prevent mutating amount on a succeeded payment
create or replace function prevent_succeeded_payment_amount_change()
returns trigger
language plpgsql
as $$
begin
  if old.status = 'succeeded' and new.amount_minor is distinct from old.amount_minor then
    raise exception 'Cannot change amount_minor on a succeeded payment';
  end if;
  return new;
end;
$$;

create trigger payments_protect_succeeded_amount
before update on payments
for each row
execute function prevent_succeeded_payment_amount_change();

-- Receipt numbering per merchant
create or replace function next_receipt_number(p_merchant_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  n bigint;
begin
  select count(*) + 1 into n from payments where merchant_id = p_merchant_id and receipt_number is not null;
  return 'R-' || to_char(now() at time zone 'UTC', 'YYYY') || '-' || lpad(n::text, 6, '0');
end;
$$;

-- Public pay page: minimal fields only (no table grants to anon)
create or replace function get_pay_request(token text)
returns table (
  business_name text,
  amount_minor bigint,
  currency text,
  description text,
  status request_status,
  expires_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    m.business_name,
    pr.amount_minor,
    pr.currency,
    pr.description,
    pr.status,
    pr.expires_at
  from payment_requests pr
  join merchants m on m.id = pr.merchant_id
  where pr.public_token = token
    and m.deleted_at is null
    and m.suspended_by_admin = false;
$$;

revoke all on function get_pay_request(text) from public;
grant execute on function get_pay_request(text) to anon, authenticated, service_role;
