import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ prisma: {} }));

import { hashTitle } from "../../lib/dedupe";

describe("duplicate helpers", () => {
  it("creates a stable hash for a normalized title", () => {
    expect(hashTitle("openai announces a release")).toBe(hashTitle("openai announces a release"));
    expect(hashTitle("openai announces a release")).not.toBe(hashTitle("another title"));
  });
});
