import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Registration } from "@/lib/registration";
import type { RegistrationStore } from "./types";

/**
 * JSON-file store for local development and tests.
 *
 * Writes to the same file are serialized through an in-process queue, so
 * concurrent requests cannot overwrite each other. This only protects a single
 * Node process; production uses the Supabase store.
 */

const queues = new Map<string, Promise<unknown>>();

function withFileLock<T>(filePath: string, task: () => Promise<T>): Promise<T> {
  const previous = queues.get(filePath) ?? Promise.resolve();
  const run = previous.then(task, task);
  queues.set(
    filePath,
    run.catch(() => undefined),
  );
  return run;
}

async function readAll(filePath: string): Promise<Registration[]> {
  try {
    const parsed = JSON.parse(await readFile(filePath, "utf8"));
    return Array.isArray(parsed) ? (parsed as Registration[]) : [];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

/** Write via temp file + rename so a crash mid-write never leaves a half file. */
async function writeAll(filePath: string, list: Registration[]): Promise<void> {
  const tmp = `${filePath}.${process.pid}.${randomUUID()}.tmp`;
  await writeFile(tmp, JSON.stringify(list, null, 2) + "\n", "utf8");
  await rename(tmp, filePath);
}

export function createFileStore(filePath: string): RegistrationStore {
  return {
    save(input) {
      return withFileLock(filePath, async () => {
        await mkdir(path.dirname(filePath), { recursive: true });
        const list = await readAll(filePath);

        const target = input.email.trim().toLowerCase();
        if (list.some((r) => r.email.trim().toLowerCase() === target)) {
          return { ok: false, reason: "duplicate_email" } as const;
        }

        const registration: Registration = {
          ...input,
          id: randomUUID(),
          createdAt: new Date().toISOString(),
        };
        list.push(registration);
        await writeAll(filePath, list);
        return { ok: true, registration } as const;
      });
    },
  };
}
