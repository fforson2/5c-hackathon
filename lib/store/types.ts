import type { Registration, RegistrationInput } from "@/lib/registration";

export type SaveResult =
  | { ok: true; registration: Registration }
  | { ok: false; reason: "duplicate_email" };

/**
 * Where registrations are persisted. Implementations must reject a second
 * registration whose email matches an existing one case-insensitively, even
 * when both arrive concurrently.
 *
 * Unexpected failures (I/O, network, auth) are thrown, not returned.
 */
export interface RegistrationStore {
  save(input: RegistrationInput): Promise<SaveResult>;
}
