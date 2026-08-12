import { describe, expect, it } from "vitest";
import { encodeCursor, filtersToSearchParams, parseListParams } from "../../lib/filterParams";

describe("list filter parameters", () => {
  it("parses filters, keywords, and cursors", () => {
    const parsed = parseListParams(
      new URLSearchParams("category=artificial-intelligence,robotics&region=asia&q=OpenAI&cursor=2026-01-01T00:00:00.000Z%7Carticle-1")
    );

    expect(parsed.filters.categorySlugs).toEqual(["artificial-intelligence", "robotics"]);
    expect(parsed.filters.regionSlug).toBe("asia");
    expect(parsed.keyword).toBe("OpenAI");
    expect(parsed.cursor).toEqual({ publishedAt: "2026-01-01T00:00:00.000Z", id: "article-1" });
  });

  it("serializes a cursor and active filters", () => {
    const cursor = { publishedAt: "2026-01-01T00:00:00.000Z", id: "article-1" };
    expect(encodeCursor(cursor)).toBe("2026-01-01T00:00:00.000Z|article-1");
    expect(filtersToSearchParams({ regionSlug: "asia" }, { cursor }).toString()).toContain("region=asia");
  });
});
