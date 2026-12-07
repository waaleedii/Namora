/**
 * Hand-maintained Supabase Database types matching supabase/migrations.
 * Regenerate with `supabase gen types typescript` when a human links a project
 * (see NEEDS_HUMAN.md); keep this file in sync until then.
 */

export type MerchantStatus =
  'not_started' | 'in_progress' | 'restricted' | 'active' | 'disabled' | 'suspended';

export type MemberRole = 'owner' | 'staff';
export type PaymentChannel = 'tap_to_pay' | 'payment_link' | 'pay_page';
export type PaymentStatus =
  | 'requires_payment'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'canceled'
  | 'refunded'
  | 'partially_refunded'
  | 'disputed';
export type RequestStatus = 'pending' | 'viewed' | 'paid' | 'expired' | 'cancelled' | 'failed';
export type RefundStatus = 'pending' | 'succeeded' | 'failed' | 'canceled';
export type ProviderId =
  'stripe_connect_au' | 'safepay_pk' | 'payfast_pk' | 'jazzcash_pk' | 'raast_pk';

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string | null;
          locale: string;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          phone?: string | null;
          locale?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      platform_admins: {
        Row: { user_id: string; created_at: string };
        Insert: { user_id: string; created_at?: string };
        Update: Partial<Database['public']['Tables']['platform_admins']['Insert']>;
      };
      merchants: {
        Row: {
          id: string;
          business_name: string;
          abn: string | null;
          country: 'AU' | 'PK';
          default_currency: 'AUD' | 'PKR';
          timezone: string;
          provider: ProviderId;
          status: MerchantStatus;
          charges_enabled: boolean;
          payouts_enabled: boolean;
          application_fee_bps: number;
          application_fee_fixed_minor: number;
          max_link_amount_minor: number;
          staff_refund_limit_minor: number;
          settings: Json;
          suspended_by_admin: boolean;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_name: string;
          abn?: string | null;
          country?: 'AU' | 'PK';
          default_currency?: 'AUD' | 'PKR';
          timezone?: string;
          provider?: ProviderId;
          status?: MerchantStatus;
          charges_enabled?: boolean;
          payouts_enabled?: boolean;
          application_fee_bps?: number;
          application_fee_fixed_minor?: number;
          max_link_amount_minor?: number;
          staff_refund_limit_minor?: number;
          settings?: Json;
          suspended_by_admin?: boolean;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['merchants']['Insert']>;
      };
      merchant_members: {
        Row: {
          merchant_id: string;
          user_id: string;
          role: MemberRole;
          created_at: string;
        };
        Insert: {
          merchant_id: string;
          user_id: string;
          role?: MemberRole;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['merchant_members']['Insert']>;
      };
      payment_requests: {
        Row: {
          id: string;
          merchant_id: string;
          created_by: string | null;
          public_token: string;
          amount_minor: number;
          currency: 'AUD' | 'PKR';
          description: string | null;
          reference: string | null;
          customer_name: string | null;
          customer_phone: string | null;
          customer_email: string | null;
          single_use: boolean;
          status: RequestStatus;
          provider_ref: string | null;
          provider_url: string | null;
          expires_at: string;
          viewed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          merchant_id: string;
          created_by?: string | null;
          public_token: string;
          amount_minor: number;
          currency: 'AUD' | 'PKR';
          description?: string | null;
          reference?: string | null;
          customer_name?: string | null;
          customer_phone?: string | null;
          customer_email?: string | null;
          single_use?: boolean;
          status?: RequestStatus;
          provider_ref?: string | null;
          provider_url?: string | null;
          expires_at: string;
          viewed_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['payment_requests']['Insert']>;
      };
      payments: {
        Row: {
          id: string;
          merchant_id: string;
          payment_request_id: string | null;
          channel: PaymentChannel;
          provider: ProviderId;
          provider_payment_id: string;
          amount_minor: number;
          currency: 'AUD' | 'PKR';
          application_fee_minor: number;
          provider_fee_minor: number | null;
          net_minor: number | null;
          status: PaymentStatus;
          failure_code: string | null;
          card_brand: string | null;
          card_last4: string | null;
          wallet_type: string | null;
          refunded_minor: number;
          receipt_token: string;
          receipt_number: string | null;
          customer_email: string | null;
          reference: string | null;
          description: string | null;
          created_by: string | null;
          succeeded_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          merchant_id: string;
          payment_request_id?: string | null;
          channel: PaymentChannel;
          provider: ProviderId;
          provider_payment_id: string;
          amount_minor: number;
          currency: 'AUD' | 'PKR';
          application_fee_minor?: number;
          provider_fee_minor?: number | null;
          net_minor?: number | null;
          status?: PaymentStatus;
          failure_code?: string | null;
          card_brand?: string | null;
          card_last4?: string | null;
          wallet_type?: string | null;
          refunded_minor?: number;
          receipt_token?: string;
          receipt_number?: string | null;
          customer_email?: string | null;
          reference?: string | null;
          description?: string | null;
          created_by?: string | null;
          succeeded_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['payments']['Insert']>;
      };
      refunds: {
        Row: {
          id: string;
          merchant_id: string;
          payment_id: string;
          provider_refund_id: string | null;
          amount_minor: number;
          currency: string;
          reason: string | null;
          status: RefundStatus;
          idempotency_key: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          merchant_id: string;
          payment_id: string;
          provider_refund_id?: string | null;
          amount_minor: number;
          currency: string;
          reason?: string | null;
          status?: RefundStatus;
          idempotency_key: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['refunds']['Insert']>;
      };
      payouts: {
        Row: {
          id: string;
          merchant_id: string;
          provider: ProviderId;
          provider_payout_id: string;
          amount_minor: number;
          currency: string;
          status: string;
          arrival_date: string | null;
          bank_last4: string | null;
          failure_reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          merchant_id: string;
          provider: ProviderId;
          provider_payout_id: string;
          amount_minor: number;
          currency: string;
          status: string;
          arrival_date?: string | null;
          bank_last4?: string | null;
          failure_reason?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['payouts']['Insert']>;
      };
      webhook_events: {
        Row: {
          id: string;
          provider: ProviderId;
          event_type: string;
          connected_account_id: string | null;
          payload: Json;
          status: 'received' | 'processed' | 'failed' | 'ignored';
          error: string | null;
          attempts: number;
          received_at: string;
          processed_at: string | null;
        };
        Insert: {
          id: string;
          provider: ProviderId;
          event_type: string;
          connected_account_id?: string | null;
          payload: Json;
          status?: 'received' | 'processed' | 'failed' | 'ignored';
          error?: string | null;
          attempts?: number;
          received_at?: string;
          processed_at?: string | null;
        };
        Update: Partial<Database['public']['Tables']['webhook_events']['Insert']>;
      };
      audit_log: {
        Row: {
          id: number;
          at: string;
          actor_user_id: string | null;
          actor_role: string | null;
          merchant_id: string | null;
          action: string;
          entity_type: string | null;
          entity_id: string | null;
          summary: Json | null;
          ip: string | null;
          user_agent: string | null;
          request_id: string | null;
        };
        Insert: {
          actor_user_id?: string | null;
          actor_role?: string | null;
          merchant_id?: string | null;
          action: string;
          entity_type?: string | null;
          entity_id?: string | null;
          summary?: Json | null;
          ip?: string | null;
          user_agent?: string | null;
          request_id?: string | null;
        };
        Update: never;
      };
    };
    Functions: {
      get_pay_request: {
        Args: { token: string };
        Returns: {
          business_name: string;
          amount_minor: number;
          currency: string;
          description: string | null;
          status: RequestStatus;
          expires_at: string;
        }[];
      };
      next_receipt_number: {
        Args: { p_merchant_id: string };
        Returns: string;
      };
      is_member: { Args: { m: string }; Returns: boolean };
      is_owner: { Args: { m: string }; Returns: boolean };
      is_platform_admin: { Args: Record<string, never>; Returns: boolean };
    };
  };
};
