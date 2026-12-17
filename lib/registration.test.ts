import { describe, expect, it } from "vitest";
import { validateRegistration, type RegistrationInput } from "./registration";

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
