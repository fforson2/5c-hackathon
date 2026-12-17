import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const validBody = {
  fullName: "Alex Rivera",
  email: "alex@example.com",
  school: "Pomona",
  role: "Undergrad",
  teamStatus: "Looking for teammates",
  dietaryNeeds: "Vegetarian",
  tshirtSize: "M",
  whyJoining: "Build something cool",
};

describe("POST /api/register", () => {
  let dir: string;
  let filePath: string;
  let previousPath: string | undefined;
  let previousDriver: string | undefined;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "api-reg-"));
    filePath = path.join(dir, "registrations.json");
    previousPath = process.env.REGISTRATIONS_PATH;
    process.env.REGISTRATIONS_PATH = filePath;
    previousDriver = process.env.STORAGE_DRIVER;
    process.env.STORAGE_DRIVER = "file";
  });

  afterEach(async () => {
    if (previousPath === undefined) {
      delete process.env.REGISTRATIONS_PATH;
    } else {
      process.env.REGISTRATIONS_PATH = previousPath;
    }
    if (previousDriver === undefined) {
      delete process.env.STORAGE_DRIVER;
    } else {
      process.env.STORAGE_DRIVER = previousDriver;
    }
    await rm(dir, { recursive: true, force: true });
  });

  async function post(body: unknown) {
    const { POST } = await import("./route");
    const request = new Request("http://localhost/api/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
    return POST(request);
  }

  it("returns 201 with registration on success", async () => {
    const res = await post(validBody);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.registration.email).toBe("alex@example.com");
    expect(json.registration.id).toBeTruthy();
  });

  it("returns 400 on invalid body", async () => {
    const res = await post({ email: "a@b.com" });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.ok).toBe(false);
    expect(json.error).toBeTruthy();
  });

  it("returns 400 on duplicate email", async () => {
    const first = await post(validBody);
    expect(first.status).toBe(201);
    const second = await post({
      ...validBody,
      fullName: "Other",
      email: "ALEX@example.com",
    });
    expect(second.status).toBe(400);
    const json = await second.json();
    expect(json.ok).toBe(false);
    expect(String(json.error).toLowerCase()).toMatch(/email/);
  });

  it("returns 400 on malformed JSON", async () => {
    const res = await post("{not-json");
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.ok).toBe(false);
  });
});
