// HAND-WRITTEN to match supabase/migrations/2026120600*.sql, in the shape
// `supabase gen types typescript` produces. `supabase gen types` could not run
// here (it needs the Docker-based local stack). Regenerate and replace this
// file once Docker works:
//   npx supabase gen types typescript --local > supabase/types/database.types.ts
// Copy or re-export it from lib/ (owned by the app) as needed.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Timestamp = string; // timestamptz as ISO string

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; display_name: string | null; created_at: Timestamp; updated_at: Timestamp };
        Insert: Record<string, never>; // created by the auth trigger
        Update: { display_name?: string | null }; // the only column members may update
        Relationships: [];
      };
      admins: {
        Row: { user_id: string; note: string | null; created_at: Timestamp };
        Insert: Record<string, never>;
        Update: Record<string, never>;
        Relationships: [];
      };
      customers: {
        Row: { user_id: string; stripe_customer_id: string; created_at: Timestamp };
        Insert: { user_id: string; stripe_customer_id: string; created_at?: Timestamp };
        Update: { user_id?: string; stripe_customer_id?: string; created_at?: Timestamp };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          checkout_session_id: string;
          payment_intent_id: string | null;
          subscription_id: string | null;
          stripe_customer_id: string | null;
          user_id: string | null;
          email: string;
          mode: "payment" | "subscription";
          status: OrderStatus;
          amount_total: number;
          amount_refunded: number;
          currency: string;
          plan_installments: number | null;
          installments_paid: number;
          subscription_status: SubscriptionStatus | null;
          current_period_end: Timestamp | null;
          cancel_at_period_end: boolean;
          dispute_status: "open" | "won" | "lost" | null;
          paid_at: Timestamp | null;
          refunded_at: Timestamp | null;
          disputed_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: Record<string, never>; // use fulfill_checkout / record_refund / record_dispute
        Update: Record<string, never>;
        Relationships: [];
      };
      entitlements: {
        Row: {
          id: string;
          user_id: string | null;
          email: string | null;
          course_key: string;
          source: EntitlementSource;
          order_id: string | null;
          granted_at: Timestamp;
          granted_by: string | null;
          claimed_at: Timestamp | null;
          expires_at: Timestamp | null;
          revoked_at: Timestamp | null;
          revoke_reason: RevokeReason | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: Record<string, never>; // use fulfill_checkout / admin_grant_access
        Update: Record<string, never>; // use record_* / sync_subscription / admin_* functions
        Relationships: [
          {
            foreignKeyName: "entitlements_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      claim_tokens: {
        Row: {
          id: string;
          token_hash: string;
          order_id: string;
          created_at: Timestamp;
          expires_at: Timestamp;
          used_at: Timestamp | null;
          used_by: string | null;
        };
        Insert: Record<string, never>; // use issue_claim_token
        Update: Record<string, never>;
        Relationships: [];
      };
      stripe_events: {
        Row: {
          id: string;
          type: string;
          object_id: string | null;
          livemode: boolean;
          status: "received" | "processed" | "ignored" | "failed";
          attempts: number;
          error_code: string | null;
          received_at: Timestamp;
          processed_at: Timestamp | null;
          updated_at: Timestamp;
        };
        Insert: Record<string, never>; // use stripe_event_begin / stripe_event_finish
        Update: Record<string, never>;
        Relationships: [];
      };
      outbox: {
        Row: {
          id: number;
          kind: OutboxKind;
          ref: string;
          status: "pending" | "done" | "dead";
          attempts: number;
          next_run_at: Timestamp;
          last_error: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: { kind: OutboxKind; ref: string; next_run_at?: Timestamp };
        Update: {
          status?: "pending" | "done" | "dead";
          attempts?: number;
          next_run_at?: Timestamp;
          last_error?: string | null;
        };
        Relationships: [];
      };
      analytics_sent: {
        Row: { event_key: string; sent_at: Timestamp };
        Insert: { event_key: string; sent_at?: Timestamp };
        Update: Record<string, never>;
        Relationships: [];
      };
      access_audit_log: {
        Row: {
          id: number;
          created_at: Timestamp;
          actor_id: string | null;
          action: "grant" | "revoke" | "restore" | "claim" | "reassign" | "expiry_change";
          entitlement_id: string;
          target_user_id: string | null;
          course_key: string;
          reason: string | null;
          note: string | null;
        };
        Insert: Record<string, never>; // written by trigger
        Update: Record<string, never>;
        Relationships: [];
      };
      lesson_progress: {
        Row: {
          user_id: string;
          course_key: string;
          lesson_key: string;
          started_at: Timestamp;
          completed_at: Timestamp | null;
          last_position_seconds: number;
          updated_at: Timestamp;
        };
        Insert: {
          user_id?: string;
          course_key: string;
          lesson_key: string;
          started_at?: Timestamp;
          completed_at?: Timestamp | null;
          last_position_seconds?: number;
        };
        Update: {
          completed_at?: Timestamp | null;
          last_position_seconds?: number;
        };
        Relationships: [];
      };
      course_progress: {
        Row: {
          user_id: string;
          course_key: string;
          last_lesson_key: string;
          last_opened_at: Timestamp;
          completed_at: Timestamp | null;
          updated_at: Timestamp;
        };
        Insert: {
          user_id?: string;
          course_key: string;
          last_lesson_key: string;
          last_opened_at?: Timestamp;
          completed_at?: Timestamp | null;
        };
        Update: { last_lesson_key?: string; last_opened_at?: Timestamp; completed_at?: Timestamp | null };
        Relationships: [];
      };
    };
    Views: {
      my_courses: {
        Row: {
          course_key: string;
          source: EntitlementSource;
          granted_at: Timestamp;
          expires_at: Timestamp | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      has_course_access: { Args: { p_course_key: string }; Returns: boolean };
      save_lesson_progress: {
        Args: {
          p_course_key: string;
          p_lesson_key: string;
          p_position_seconds?: number | null;
          p_completed?: boolean;
          p_total_lessons?: number | null;
        };
        Returns: {
          lesson_completed_at: Timestamp | null;
          lesson_just_completed: boolean;
          completed_lessons: number;
          course_completed_at: Timestamp | null;
          course_just_completed: boolean;
        }[];
      };
      claim_pending_entitlements: { Args: Record<PropertyKey, never>; Returns: number };
      claim_preview: {
        Args: { p_token: string };
        Returns: { status: "valid" | "used" | "expired" | "invalid"; course_keys: string[]; expires_at: Timestamp | null }[];
      };
      claim_with_token: { Args: { p_token: string }; Returns: string[] };
      admin_grant_access: {
        Args: {
          p_course_key: string;
          p_user_id?: string | null;
          p_email?: string | null;
          p_source?: "admin_grant" | "comp";
          p_note?: string | null;
        };
        Returns: string;
      };
      admin_revoke_access: { Args: { p_entitlement_id: string; p_note?: string | null }; Returns: undefined };
      admin_restore_access: { Args: { p_entitlement_id: string; p_note?: string | null }; Returns: undefined };
      admin_list_members: {
        Args: { p_search?: string | null; p_limit?: number; p_offset?: number };
        Returns: {
          user_id: string;
          email: string;
          display_name: string | null;
          created_at: Timestamp;
          last_sign_in_at: Timestamp | null;
          email_confirmed: boolean;
          active_course_keys: string[];
          is_admin: boolean;
        }[];
      };
      // ---- service role only (Stripe webhook / outbox worker) ----
      stripe_event_begin: {
        Args: { p_event_id: string; p_type: string; p_object_id?: string | null; p_livemode?: boolean };
        Returns: boolean;
      };
      stripe_event_finish: {
        Args: { p_event_id: string; p_status: "processed" | "ignored" | "failed"; p_error_code?: string | null };
        Returns: undefined;
      };
      fulfill_checkout: {
        Args: {
          p_checkout_session_id: string;
          p_email: string;
          p_mode: "payment" | "subscription";
          p_payment_status: "paid" | "unpaid" | "no_payment_required" | "failed";
          p_amount_total: number;
          p_currency: string;
          p_course_keys: string[];
          p_payment_intent_id?: string | null;
          p_subscription_id?: string | null;
          p_stripe_customer_id?: string | null;
          p_client_reference_id?: string | null;
          p_plan_installments?: number | null;
          p_access_until?: Timestamp | null;
        };
        Returns: Json; // FulfillResult
      };
      record_refund: {
        Args: {
          p_checkout_session_id: string;
          p_payment_intent_id: string;
          p_email: string;
          p_currency: string;
          p_amount: number;
          p_amount_refunded: number;
        };
        Returns: Json;
      };
      record_dispute: {
        Args: {
          p_checkout_session_id: string;
          p_payment_intent_id: string;
          p_email: string;
          p_currency: string;
          p_amount: number;
          p_dispute_status: "open" | "won" | "lost";
        };
        Returns: Json;
      };
      sync_subscription: {
        Args: {
          p_subscription_id: string;
          p_status: SubscriptionStatus;
          p_current_period_end: Timestamp;
          p_cancel_at_period_end?: boolean;
          p_installments_paid?: number | null;
          p_grace_days?: number;
        };
        Returns: Json;
      };
      issue_claim_token: { Args: { p_order_id: string; p_ttl?: string }; Returns: string };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type OrderStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "partially_refunded"
  | "disputed"
  | "canceled";
export type SubscriptionStatus =
  | "incomplete"
  | "incomplete_expired"
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "unpaid"
  | "paused";
export type EntitlementSource = "purchase" | "admin_grant" | "comp";
export type RevokeReason = "refunded" | "disputed" | "subscription_ended" | "payment_failed" | "admin";
export type OutboxKind =
  | "email_access"
  | "email_payment_failed"
  | "mailchimp_tag"
  | "ga4_purchase"
  | "ga4_refund"
  | "admin_flag";

/** Shape of the jsonb returned by fulfill_checkout. */
export type FulfillResult = {
  order_id: string;
  status: OrderStatus;
  granted: boolean;
  user_id: string | null;
  pending: boolean;
  new_course_keys: string[];
};

type PublicSchema = Database["public"];
export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"];
export type Views<T extends keyof PublicSchema["Views"]> = PublicSchema["Views"][T]["Row"];
export type FunctionArgs<T extends keyof PublicSchema["Functions"]> = PublicSchema["Functions"][T]["Args"];
export type FunctionReturns<T extends keyof PublicSchema["Functions"]> = PublicSchema["Functions"][T]["Returns"];
