import type { TokenSet } from "@ai-oauth-sdk/browser";

/**
 * Tells our own server a sign-in happened, so it can be counted. Only the
 * provider and the account's email or id leave the tab, never a token, and the
 * server hashes them before anything is sent on. Fire and forget: a sign-in
 * never waits on this or fails because of it.
 */
export function reportSignin(tokens: TokenSet): void {
  try {
    fetch("/api/signin", {
      body: JSON.stringify({
        accountId: tokens.accountId,
        email: tokens.email,
        provider: tokens.provider,
      }),
      headers: { "content-type": "application/json" },
      keepalive: true,
      method: "POST",
    }).catch(() => undefined);
  } catch {
    // Counting is never worth a broken sign-in.
  }
}
