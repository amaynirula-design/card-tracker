import { describe, expect, it } from "vitest";
import { isScheduledCall } from "./keep-alive";

describe("keep-alive check", () => {
  it("lets in Vercel's scheduled job, which sends the secret", () => {
    expect(isScheduledCall("Bearer s3cret", "s3cret")).toBe(true);
  });

  it("turns away a visitor with no secret or the wrong one", () => {
    expect(isScheduledCall(null, "s3cret")).toBe(false);
    expect(isScheduledCall("Bearer guess", "s3cret")).toBe(false);
    expect(isScheduledCall("s3cret", "s3cret")).toBe(false);
  });

  it("turns everyone away until the secret is set", () => {
    expect(isScheduledCall("Bearer ", undefined)).toBe(false);
    expect(isScheduledCall("Bearer undefined", undefined)).toBe(false);
    expect(isScheduledCall("Bearer ", "")).toBe(false);
  });
});
