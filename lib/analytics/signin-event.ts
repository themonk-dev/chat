import { createHmac } from "node:crypto";

export type SigninEvent = { c: string; p: string; u: string };

const PROVIDER = /^[a-z0-9-]{1,24}$/;
const COUNTRY = /^[A-Z]{2}$/;
const MAX_FIELD = 320;

const text = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() && value.length <= MAX_FIELD
    ? value.trim()
    : undefined;

/**
 * A keyed hash, so the stored value can't be turned back into an email by
 * hashing a list of guesses. The email counts one person across providers;
 * without one, the provider's account id counts one account. Empty when the
 * provider gave neither: still a sign-in, just not a user.
 */
export function userHash(
  key: string,
  provider: string,
  email: string | undefined,
  accountId: string | undefined
): string {
  let subject: string | undefined;

  if (email) {
    subject = `email:${email.toLowerCase()}`;
  } else if (accountId) {
    subject = `account:${provider}:${accountId}`;
  }

  if (!subject) {
    return "";
  }

  return createHmac("sha256", key).update(subject).digest("hex").slice(0, 32);
}

/** Turns what the page sent into the event the counter takes, or nothing. */
export function signinEvent(
  key: string,
  body: unknown,
  country: string | null
): SigninEvent | undefined {
  if (!body || typeof body !== "object") {
    return;
  }

  const { accountId, email, provider } = body as Record<string, unknown>;

  if (typeof provider !== "string" || !PROVIDER.test(provider)) {
    return;
  }

  return {
    c: country && COUNTRY.test(country) ? country : "XX",
    p: provider,
    u: userHash(key, provider, text(email), text(accountId)),
  };
}
