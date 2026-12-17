import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { RegistrationInput } from "@/lib/registration";
import { createFileStore } from "./file-store";
import { getStore } from "./index";
import {
  createSupabaseStore,
  type RegistrationRow,
  type SupabaseInsertClient,
} from "./supabase-store";
import type { RegistrationStore } from "./types";

const alex: RegistrationInput = {
  fullName: "Alex Rivera",
  email: "alex@example.com",
  school: "Pomona",
  role: "Undergrad",
  teamStatus: "Looking for teammates",
  dietaryNeeds: "Vegetarian",
  tshirtSize: "M",
  whyJoining: "Build something cool",
};

const minimal: RegistrationInput = {
  fullName: "Sam Lee",
  email: "sam@example.com",
  school: "Harvey Mudd",
  role: "Grad",
  teamStatus: "Solo",
};

/**
 * In-memory stand-in for Supabase that mimics the real table: generated id and
 * created_at, and a unique index on lower(email) raising Postgres 23505.
 */
function fakeSupabase(): SupabaseInsertClient & { rows: RegistrationRow[] } {
  const rows: RegistrationRow[] = [];
  return {
    rows,
    from: () => ({
      insert: (row) => ({
        select: () => ({
          single: async () => {
            await Promise.resolve(); // yield, like a network call
            const target = row.email.toLowerCase();
            if (rows.some((r) => r.email.toLowerCase() === target)) {
              return {
                data: null,
                error: { code: "23505", message: "duplicate key value" },
              };
            }
            const stored: RegistrationRow = {
              ...row,
              id: randomUUID(),
              created_at: new Date().toISOString(),
              confirmation_sent_at: null,
            };
            rows.push(stored);
            return { data: stored, error: null };
          },
        }),
      }),
    }),
  };
}

type Harness = { store: RegistrationStore; count(): Promise<number> };

const drivers: Array<{
  name: string;
  setup(): Promise<Harness & { cleanup(): Promise<void> }>;
}> = [
  {
    name: "file store",
    async setup() {
      const dir = await mkdtemp(path.join(tmpdir(), "store-"));
      const filePath = path.join(dir, "registrations.json");
      return {
        store: createFileStore(filePath),
        async count() {
          return JSON.parse(await readFile(filePath, "utf8")).length;
        },
        cleanup: () => rm(dir, { recursive: true, force: true }),
      };
    },
  },
  {
    name: "supabase store (fake client)",
    async setup() {
      const client = fakeSupabase();
      return {
        store: createSupabaseStore(client),
        count: async () => client.rows.length,
        cleanup: async () => {},
      };
    },
  },
];

describe.each(drivers)("$name", ({ setup }) => {
  let h: Awaited<ReturnType<typeof setup>>;

  beforeEach(async () => {
    h = await setup();
  });
  afterEach(async () => {
    await h.cleanup();
  });

  it("saves and returns a registration with id and createdAt", async () => {
    const result = await h.store.save(alex);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.registration.id).toBeTruthy();
    expect(result.registration.createdAt).toBeTruthy();
    expect(result.registration).toMatchObject(alex);
    expect(await h.count()).toBe(1);
  });

  it("omits optional fields that were not provided", async () => {
    const result = await h.store.save(minimal);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.registration.dietaryNeeds).toBeUndefined();
    expect(result.registration.tshirtSize).toBeUndefined();
    expect(result.registration.whyJoining).toBeUndefined();
  });

  it("rejects a duplicate email case-insensitively", async () => {
    await h.store.save(alex);
    const second = await h.store.save({ ...alex, email: "ALEX@Example.com" });
    expect(second).toEqual({ ok: false, reason: "duplicate_email" });
    expect(await h.count()).toBe(1);
  });

  it("keeps every registration when many arrive at once", async () => {
    const results = await Promise.all(
      Array.from({ length: 25 }, (_, i) =>
        h.store.save({ ...minimal, email: `person${i}@example.com` }),
      ),
    );
    expect(results.every((r) => r.ok)).toBe(true);
    expect(await h.count()).toBe(25);
  });

  it("accepts only one of two simultaneous signups with the same email", async () => {
    const results = await Promise.all([
      h.store.save(alex),
      h.store.save({ ...alex, email: "Alex@example.com" }),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(await h.count()).toBe(1);
  });
});

describe("supabase store errors", () => {
  it("throws on non-duplicate database errors", async () => {
    const client: SupabaseInsertClient = {
      from: () => ({
        insert: () => ({
          select: () => ({
            single: async () => ({
              data: null,
              error: { code: "42501", message: "permission denied" },
            }),
          }),
        }),
      }),
    };
    await expect(createSupabaseStore(client).save(alex)).rejects.toThrow(
      /permission denied/,
    );
  });
});

describe("getStore", () => {
  it("defaults to the file store", () => {
    expect(getStore({})).toBeDefined();
  });

  it("requires Supabase credentials when driver is supabase", () => {
    expect(() =>
      getStore({ STORAGE_DRIVER: "supabase" }),
    ).toThrow(/SUPABASE_URL/);
  });

  it("rejects unknown drivers", () => {
    expect(() =>
      getStore({ STORAGE_DRIVER: "mongo" }),
    ).toThrow(/Unknown STORAGE_DRIVER/);
  });
});
