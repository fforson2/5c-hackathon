import {
  saveRegistration,
  validateRegistration,
} from "@/lib/registration";

function storePath(): string | undefined {
  return process.env.REGISTRATIONS_PATH || undefined;
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: "Malformed JSON body" },
      { status: 400 },
    );
  }

  const validated = validateRegistration(body);
  if (!validated.ok) {
    return Response.json(
      { ok: false, error: validated.error },
      { status: 400 },
    );
  }

  try {
    const registration = await saveRegistration(
      validated.data,
      storePath(),
    );
    return Response.json({ ok: true, registration }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to save registration";
    return Response.json({ ok: false, error: message }, { status: 400 });
  }
}
