import { after } from "next/server";
import { signinEvent } from "@/lib/analytics/signin-event";

export const runtime = "nodejs";

/** The counter on themonk.dev (Workers Analytics Engine). */
const COUNTER = "https://themonk.dev/api/signin";
const MAX_BODY = 1024;
const TIMEOUT_MS = 5000;

const done = () => new Response(null, { status: 204 });

/**
 * Counts a sign-in. Answers 204 whatever happens, at once: the forward runs
 * after the response, and nothing about it reaches the page. Off until both
 * SIGNIN_HASH_KEY and SIGNIN_EVENT_TOKEN are set.
 */
export async function POST(request: Request) {
  const key = process.env.SIGNIN_HASH_KEY;
  const token = process.env.SIGNIN_EVENT_TOKEN;

  if (!(key && token)) {
    return done();
  }

  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return done();
  }

  const raw = await request.text().catch(() => "");

  if (!raw || raw.length > MAX_BODY) {
    return done();
  }

  let body: unknown;

  try {
    body = JSON.parse(raw);
  } catch {
    return done();
  }

  const event = signinEvent(
    key,
    body,
    request.headers.get("x-vercel-ip-country")
  );

  if (!event) {
    return done();
  }

  after(() =>
    fetch(COUNTER, {
      body: JSON.stringify(event),
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      method: "POST",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }).catch(() => undefined)
  );

  return done();
}
