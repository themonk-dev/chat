import { describe, expect, it } from "vitest";
import { signinEvent, userHash } from "./signin-event";

const KEY = "test-key";

describe("userHash", () => {
  it("counts one email as one person, whatever the case or provider", () => {
    const a = userHash(KEY, "openai", "Ana@Example.com", "acct-1");
    const b = userHash(KEY, "claude", "ana@example.com", undefined);

    expect(a).toBe(b);
    expect(a).toMatch(/^[a-f0-9]{32}$/);
  });

  it("falls back to the provider's account id", () => {
    const a = userHash(KEY, "openai", undefined, "acct-1");

    expect(a).toMatch(/^[a-f0-9]{32}$/);
    expect(a).not.toBe(userHash(KEY, "xai", undefined, "acct-1"));
  });

  it("is empty when there is neither", () => {
    expect(userHash(KEY, "openai", undefined, undefined)).toBe("");
  });

  it("changes with the key, so a guessed email can't be matched", () => {
    expect(userHash(KEY, "openai", "ana@example.com", undefined)).not.toBe(
      userHash("other", "openai", "ana@example.com", undefined)
    );
  });
});

describe("signinEvent", () => {
  it("never carries the email or the account id", () => {
    const event = signinEvent(
      KEY,
      { accountId: "acct-1", email: "ana@example.com", provider: "openai" },
      "IN"
    );

    expect(event?.p).toBe("openai");
    expect(event?.c).toBe("IN");
    expect(JSON.stringify(event)).not.toContain("example.com");
    expect(JSON.stringify(event)).not.toContain("acct-1");
  });

  it("drops a body without a usable provider", () => {
    expect(signinEvent(KEY, { provider: "Open AI" }, null)).toBeUndefined();
    expect(signinEvent(KEY, null, null)).toBeUndefined();
  });

  it("marks an unknown country", () => {
    expect(signinEvent(KEY, { provider: "qwen" }, null)?.c).toBe("XX");
  });
});
