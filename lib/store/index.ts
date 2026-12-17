import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { createFileStore } from "./file-store";
import { createSupabaseStore } from "./supabase-store";
import type { RegistrationStore } from "./types";

export type { RegistrationStore, SaveResult } from "./types";

const DEFAULT_FILE_PATH = path.join(process.cwd(), "data", "registrations.json");

type Env = Record<string, string | undefined>;

let supabaseStore: RegistrationStore | undefined;

/**
 * Picks the store from env:
 *   STORAGE_DRIVER=supabase  → needs SUPABASE_URL + SUPABASE_SECRET_KEY
 *   STORAGE_DRIVER=file      → REGISTRATIONS_PATH or data/registrations.json (default)
 */
export function getStore(env: Env = process.env): RegistrationStore {
  const driver = env.STORAGE_DRIVER ?? "file";

  if (driver === "supabase") {
    if (!supabaseStore) {
      const url = env.SUPABASE_URL;
      const key = env.SUPABASE_SECRET_KEY;
      if (!url || !key) {
        throw new Error(
          "STORAGE_DRIVER=supabase requires SUPABASE_URL and SUPABASE_SECRET_KEY",
        );
      }
      const client = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      supabaseStore = createSupabaseStore(client);
    }
    return supabaseStore;
  }

  if (driver === "file") {
    return createFileStore(env.REGISTRATIONS_PATH || DEFAULT_FILE_PATH);
  }

  throw new Error(`Unknown STORAGE_DRIVER "${driver}" (expected "file" or "supabase")`);
}
