import { validateRegistration } from "@/lib/registration";
import { getStore } from "@/lib/store";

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
    const result = await getStore().save(validated.data);
    if (!result.ok) {
      // Status codes (409 here, generic 500 below) are reworked in Step 3.
      return Response.json(
        { ok: false, error: "Email is already registered" },
        { status: 400 },
      );
    }
    return Response.json(
      { ok: true, registration: result.registration },
      { status: 201 },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to save registration";
    return Response.json({ ok: false, error: message }, { status: 400 });
  }
}
