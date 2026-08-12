import { describe, expect, it } from "vitest";
import { isAuthorizedCronRequest } from "../../lib/cron";

describe("cron request authorization", () => {
  it("accepts only the matching bearer token", () => {
    expect(isAuthorizedCronRequest("Bearer test-secret", "test-secret")).toBe(true);
    expect(isAuthorizedCronRequest("Bearer wrong-secret", "test-secret")).toBe(false);
  });

  it("rejects requests when the cron secret is absent", () => {
    expect(isAuthorizedCronRequest("Bearer test-secret", undefined)).toBe(false);
  });
});
