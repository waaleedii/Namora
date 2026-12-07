-- Row Level Security policies (Phase 2)

create or replace function is_member(m uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from merchant_members where merchant_id = m and user_id = auth.uid()
  );
$$;

create or replace function is_owner(m uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from merchant_members
    where merchant_id = m and user_id = auth.uid() and role = 'owner'
  );
$$;

create or replace function is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from platform_admins where user_id = auth.uid());
$$;

alter table profiles enable row level security;
alter table platform_admins enable row level security;
alter table merchants enable row level security;
alter table merchant_members enable row level security;
alter table staff_invites enable row level security;
alter table provider_accounts enable row level security;
alter table terminal_locations enable row level security;
alter table payment_requests enable row level security;
alter table payments enable row level security;
alter table refunds enable row level security;
alter table payouts enable row level security;
alter table disputes enable row level security;
alter table receipt_log enable row level security;
alter table webhook_events enable row level security;
alter table audit_log enable row level security;
alter table rate_limits enable row level security;
alter table app_settings enable row level security;

-- profiles: own row
create policy profiles_self_select on profiles
  for select using (id = auth.uid() or is_platform_admin());
create policy profiles_self_update on profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_self_insert on profiles
  for insert with check (id = auth.uid());

-- merchants: members read; owners update non-sensitive columns
create policy merchants_member_select on merchants
  for select using (is_member(id) or is_platform_admin());
create policy merchants_owner_update on merchants
  for update using (is_owner(id)) with check (is_owner(id));

revoke update on merchants from authenticated;
grant update (business_name, abn, timezone, settings) on merchants to authenticated;

-- membership: members see co-members; writes via Edge Functions (service role)
create policy members_select on merchant_members
  for select using (is_member(merchant_id) or is_platform_admin());

create policy staff_invites_owner_select on staff_invites
  for select using (is_owner(merchant_id) or is_platform_admin());

-- tenant tables: members read; writes via service-role Edge Functions
create policy provider_accounts_select on provider_accounts
  for select using (is_member(merchant_id) or is_platform_admin());
create policy terminal_locations_select on terminal_locations
  for select using (is_member(merchant_id) or is_platform_admin());
create policy payment_requests_select on payment_requests
  for select using (is_member(merchant_id) or is_platform_admin());
create policy payments_select on payments
  for select using (is_member(merchant_id) or is_platform_admin());
create policy refunds_select on refunds
  for select using (is_member(merchant_id) or is_platform_admin());
create policy payouts_select on payouts
  for select using (is_member(merchant_id) or is_platform_admin());
create policy disputes_select on disputes
  for select using (is_member(merchant_id) or is_platform_admin());
create policy receipt_log_select on receipt_log
  for select using (is_member(merchant_id) or is_platform_admin());
create policy audit_select on audit_log
  for select using (
    (merchant_id is not null and is_owner(merchant_id)) or is_platform_admin()
  );

-- admin-only reads
create policy webhook_events_admin on webhook_events
  for select using (is_platform_admin());
create policy app_settings_admin on app_settings
  for all using (is_platform_admin()) with check (is_platform_admin());
create policy platform_admins_admin on platform_admins
  for select using (is_platform_admin());

-- No client write policies on tenant money tables => only service role writes.
-- audit_log: append-only
revoke update, delete on audit_log from anon, authenticated;
revoke insert on audit_log from anon, authenticated;
