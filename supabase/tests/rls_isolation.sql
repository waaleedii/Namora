-- RLS isolation tests (run against local Supabase with pgTAP when available).
-- These statements document expected behaviour; CI can run them via supabase test db
-- once a linked local stack exists (NEEDS_HUMAN: supabase start).

begin;

-- Expect: anon cannot select merchants
set local role anon;
select throws_ok(
  $$ select count(*) from merchants $$,
  '42501',
  null,
  'anon cannot select merchants'
);

reset role;
rollback;

-- Manual assertions (when pgTAP not installed):
-- 1) user A JWT cannot read merchant B payments
-- 2) staff cannot update merchants.status / charges_enabled
-- 3) audit_log rejects update/delete from authenticated
-- 4) get_pay_request(token) returns only public fields
