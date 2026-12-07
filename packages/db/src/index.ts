export type {
  Database,
  Json,
  MerchantStatus,
  MemberRole,
  PaymentChannel,
  PaymentStatus,
  RequestStatus,
  RefundStatus,
  ProviderId,
} from './types.js';

export const DB_PACKAGE = '@namora/db' as const;

/** Tables that must never be writable by clients (service-role Edge Functions only). */
export const SERVICE_ROLE_WRITE_TABLES = [
  'payments',
  'refunds',
  'payouts',
  'disputes',
  'payment_requests',
  'provider_accounts',
  'terminal_locations',
  'webhook_events',
  'rate_limits',
  'receipt_log',
  'audit_log',
] as const;
