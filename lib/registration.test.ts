import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  saveRegistration,
  validateRegistration,
  type RegistrationInput,
} from "./registration";

const validPayload: RegistrationInput = {
  fullName: "Alex Rivera",
  email: "alex@example.com",
  school: "Pomona",
  role: "Undergrad",
  teamStatus: "Looking for teammates",
  dietaryNeeds: "Vegetarian",
  tshirtSize: "M",
  whyJoining: "Build something cool",
};

describe("validateRegistration", () => {
  it("accepts a complete valid payload", () => {
    const result = validateRegistration(validPayload);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.email).toBe("alex@example.com");
      expect(result.data.fullName).toBe("Alex Rivera");
    }
  });

  it("rejects missing required fields", () => {
    const result = validateRegistration({ email: "a@b.com" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.length).toBeGreaterThan(0);
    }
  });

  it("rejects invalid email", () => {
    const result = validateRegistration({
      ...validPayload,
      email: "not-an-email",
    });
    expect(result.ok).toBe(false);
  });

  it("rejects invalid role / teamStatus", () => {
    const badRole = validateRegistration({
      ...validPayload,
      role: "Professor",
    });
    expect(badRole.ok).toBe(false);

    const badTeam = validateRegistration({
      ...validPayload,
      teamStatus: "Maybe",
    });
    expect(badTeam.ok).toBe(false);
  });
});

describe("saveRegistration", () => {
  let dir: string;
  let filePath: string;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "reg-"));
    filePath = path.join(dir, "registrations.json");
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("appends and returns record with id and createdAt", async () => {
    const record = await saveRegistration(validPayload, filePath);
    expect(record.id).toBeTruthy();
    expect(record.createdAt).toBeTruthy();
    expect(record.email).toBe("alex@example.com");

    const raw = await readFile(filePath, "utf8");
    const list = JSON.parse(raw);
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(record.id);
  });

  it("rejects duplicate email case-insensitively", async () => {
    await saveRegistration(validPayload, filePath);
    await expect(
      saveRegistration(
        { ...validPayload, fullName: "Other", email: "ALEX@example.com" },
        filePath,
      ),
    ).rejects.toThrow(/email/i);
  });

  it("allows empty optional fields", async () => {
    const minimal: RegistrationInput = {
      fullName: "Sam Lee",
      email: "sam@example.com",
      school: "Harvey Mudd",
      role: "Grad",
      teamStatus: "Solo",
    };
    const record = await saveRegistration(minimal, filePath);
    expect(record.email).toBe("sam@example.com");
    expect(record.dietaryNeeds == null || record.dietaryNeeds === "").toBe(
      true,
    );
  });
});
