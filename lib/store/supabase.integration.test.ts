/**
 * Hits the real Supabase project from .env.local. Skipped by `npm test`;
 * run explicitly with `npm run test:supabase`. Rows it creates are deleted.
 */
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { afterAll, describe, expect, it } from "vitest";
import { createSupabaseStore } from "./supabase-store";

const enabled = process.env.SUPABASE_INTEGRATION === "1";
if (enabled && existsSync(".env.local")) process.loadEnvFile(".env.local");

describe.runIf(enabled)("supabase store (real project)", () => {
  const client = enabled
    ? createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : (undefined as never);
  const store = enabled ? createSupabaseStore(client) : (undefined as never);
  const email = `integration-${randomUUID()}@test.invalid`;
  const createdIds: string[] = [];

  afterAll(async () => {
    if (createdIds.length) {
      const { error } = await client.from("registrations").delete().in("id", createdIds);
      if (error) throw new Error(`cleanup failed: ${error.message}`);
    }
  });

  it("inserts a row and maps it back", async () => {
    const result = await store.save({
      fullName: "Integration Test",
      email,
      school: "Test",
      role: "Other",
      teamStatus: "Solo",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    createdIds.push(result.registration.id);
    expect(result.registration.email).toBe(email);
    expect(result.registration.tshirtSize).toBeUndefined();
  });

  it("rejects the same email in different case via the unique index", async () => {
    const result = await store.save({
      fullName: "Integration Test 2",
      email: email.toUpperCase(),
      school: "Test",
      role: "Other",
      teamStatus: "Solo",
    });
    expect(result).toEqual({ ok: false, reason: "duplicate_email" });
  });
});
