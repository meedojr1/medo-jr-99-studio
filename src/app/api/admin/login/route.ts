import { cookies } from "next/headers";
import {
  createSessionToken,
  isAuthConfigured,
  isPasswordValid,
  SESSION_MAX_AGE,
  sessionCookieOptions,
} from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isAuthConfigured()) {
    return Response.json(
      { error: "Server is missing ADMIN_PASSWORD or SESSION_SECRET" },
      { status: 500 },
    );
  }

  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!password || !isPasswordValid(password)) {
    return Response.json({ error: "Incorrect password" }, { status: 401 });
  }

  const token = createSessionToken();
  if (!token) {
    return Response.json({ error: "Session not configured" }, { status: 500 });
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, token, sessionCookieOptions(SESSION_MAX_AGE));
  return Response.json({ ok: true });
}
