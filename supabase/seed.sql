-- Idempotent-ish seed for local/dev. Auth users must exist (see scripts/seed.ts).
-- This SQL seeds domain rows assuming fixed demo UUIDs created by the seed script.

-- Placeholder note: full auth user creation requires service role / Auth Admin API.
-- scripts/seed.ts creates users then calls this SQL with the resulting ids.

insert into app_settings (key, value)
values
  ('platform_fee_note', '{"text":"Fees are set by the payment provider and the operator."}'::jsonb),
  ('charge_model', '"direct"'::jsonb)
on conflict (key) do update set value = excluded.value, updated_at = now();
