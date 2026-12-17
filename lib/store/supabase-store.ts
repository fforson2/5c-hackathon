import type {
  Registration,
  RegistrationInput,
  Role,
  TeamStatus,
  TshirtSize,
} from "@/lib/registration";
import type { RegistrationStore } from "./types";

const TABLE = "registrations";
const UNIQUE_VIOLATION = "23505";

/** Row shape of `public.registrations` (see supabase/migrations). */
export type RegistrationRow = {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  school: string;
  role: Role;
  team_status: TeamStatus;
  tshirt_size: TshirtSize | null;
  dietary_needs: string | null;
  why_joining: string | null;
  confirmation_sent_at: string | null;
};

type InsertRow = Omit<RegistrationRow, "id" | "created_at" | "confirmation_sent_at">;

type PostgrestError = { code?: string; message: string };

/**
 * The slice of the Supabase client this store uses. Typed narrowly so tests
 * can pass an in-memory fake; a real `SupabaseClient` satisfies it.
 */
export type SupabaseInsertClient = {
  from(table: string): {
    insert(row: InsertRow): {
      select(): {
        single(): PromiseLike<{
          data: RegistrationRow | null;
          error: PostgrestError | null;
        }>;
      };
    };
  };
};

export function toRow(input: RegistrationInput): InsertRow {
  return {
    full_name: input.fullName,
    email: input.email,
    school: input.school,
    role: input.role,
    team_status: input.teamStatus,
    tshirt_size: input.tshirtSize ?? null,
    dietary_needs: input.dietaryNeeds ?? null,
    why_joining: input.whyJoining ?? null,
  };
}

export function fromRow(row: RegistrationRow): Registration {
  const registration: Registration = {
    id: row.id,
    createdAt: row.created_at,
    fullName: row.full_name,
    email: row.email,
    school: row.school,
    role: row.role,
    teamStatus: row.team_status,
  };
  if (row.tshirt_size) registration.tshirtSize = row.tshirt_size;
  if (row.dietary_needs) registration.dietaryNeeds = row.dietary_needs;
  if (row.why_joining) registration.whyJoining = row.why_joining;
  return registration;
}

/**
 * Duplicate emails are rejected by the database's unique index on
 * lower(email), which is atomic — no read-then-write race.
 */
export function createSupabaseStore(client: SupabaseInsertClient): RegistrationStore {
  return {
    async save(input) {
      const { data, error } = await client
        .from(TABLE)
        .insert(toRow(input))
        .select()
        .single();

      if (error) {
        if (error.code === UNIQUE_VIOLATION) {
          return { ok: false, reason: "duplicate_email" };
        }
        throw new Error(`Supabase insert failed: ${error.message}`);
      }
      if (!data) throw new Error("Supabase insert returned no row");

      return { ok: true, registration: fromRow(data) };
    },
  };
}
