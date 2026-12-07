import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/supabase/types/database.types";

export type { Database };

/** Supabase client typed against the hand-written schema types. */
export type AppSupabaseClient = SupabaseClient<Database>;
