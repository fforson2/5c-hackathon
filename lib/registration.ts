import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type Role = "Undergrad" | "Grad" | "Other";
export type TeamStatus = "Solo" | "Have a team" | "Looking for teammates";
export type TshirtSize =
  | "XS"
  | "S"
  | "M"
  | "L"
  | "XL"
  | "XXL"
  | "Prefer not to say";

export type RegistrationInput = {
  fullName: string;
  email: string;
  school: string;
  role: Role;
  teamStatus: TeamStatus;
  dietaryNeeds?: string;
  tshirtSize?: TshirtSize;
  whyJoining?: string;
};

export type Registration = RegistrationInput & {
  id: string;
  createdAt: string;
};

const ROLES: Role[] = ["Undergrad", "Grad", "Other"];
const TEAM_STATUSES: TeamStatus[] = [
  "Solo",
  "Have a team",
  "Looking for teammates",
];
const TSHIRT_SIZES: TshirtSize[] = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "Prefer not to say",
];

const DEFAULT_PATH = path.join(process.cwd(), "data", "registrations.json");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateRegistration(
  input: unknown,
):
  | { ok: true; data: RegistrationInput }
  | { ok: false; error: string } {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Invalid registration payload" };
  }

  const body = input as Record<string, unknown>;

  if (!isNonEmptyString(body.fullName)) {
    return { ok: false, error: "Full name is required" };
  }
  if (!isNonEmptyString(body.email)) {
    return { ok: false, error: "Email is required" };
  }
  if (!EMAIL_RE.test(body.email.trim())) {
    return { ok: false, error: "Email is invalid" };
  }
  if (!isNonEmptyString(body.school)) {
    return { ok: false, error: "School / affiliation is required" };
  }
  if (!isNonEmptyString(body.role) || !ROLES.includes(body.role as Role)) {
    return { ok: false, error: "Role is invalid" };
  }
  if (
    !isNonEmptyString(body.teamStatus) ||
    !TEAM_STATUSES.includes(body.teamStatus as TeamStatus)
  ) {
    return { ok: false, error: "Team status is invalid" };
  }

  if (
    body.tshirtSize != null &&
    body.tshirtSize !== "" &&
    !TSHIRT_SIZES.includes(body.tshirtSize as TshirtSize)
  ) {
    return { ok: false, error: "T-shirt size is invalid" };
  }

  const data: RegistrationInput = {
    fullName: body.fullName.trim(),
    email: body.email.trim(),
    school: body.school.trim(),
    role: body.role as Role,
    teamStatus: body.teamStatus as TeamStatus,
  };

  if (typeof body.dietaryNeeds === "string" && body.dietaryNeeds.trim()) {
    data.dietaryNeeds = body.dietaryNeeds.trim();
  }
  if (
    typeof body.tshirtSize === "string" &&
    TSHIRT_SIZES.includes(body.tshirtSize as TshirtSize)
  ) {
    data.tshirtSize = body.tshirtSize as TshirtSize;
  }
  if (typeof body.whyJoining === "string" && body.whyJoining.trim()) {
    data.whyJoining = body.whyJoining.trim();
  }

  return { ok: true, data };
}

async function readRegistrations(filePath: string): Promise<Registration[]> {
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Registration[]) : [];
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return [];
    throw err;
  }
}

export async function emailExists(
  email: string,
  filePath: string = DEFAULT_PATH,
): Promise<boolean> {
  const list = await readRegistrations(filePath);
  const target = email.trim().toLowerCase();
  return list.some((r) => r.email.toLowerCase() === target);
}

export async function saveRegistration(
  data: RegistrationInput,
  filePath: string = DEFAULT_PATH,
): Promise<Registration> {
  await mkdir(path.dirname(filePath), { recursive: true });

  const list = await readRegistrations(filePath);
  const target = data.email.trim().toLowerCase();
  if (list.some((r) => r.email.toLowerCase() === target)) {
    throw new Error("Email is already registered");
  }

  const registration: Registration = {
    ...data,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };

  list.push(registration);
  await writeFile(filePath, JSON.stringify(list, null, 2) + "\n", "utf8");
  return registration;
}
