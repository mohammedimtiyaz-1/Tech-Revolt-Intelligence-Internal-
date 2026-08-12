import { describe, expect, it } from "vitest";
import { canonicalizeUrl, normalizeTitle, slugify } from "../../lib/normalize";

describe("normalization helpers", () => {
  it("removes known publication suffixes from article titles", () => {
    expect(normalizeTitle("OpenAI announces a release — TechCrunch")).toBe("openai announces a release");
  });

  it("removes tracking parameters and fragments from URLs", () => {
    expect(canonicalizeUrl("https://example.com/news?utm_source=rss&id=42#article")).toBe(
      "https://example.com/news?id=42"
    );
  });

  it("creates stable taxonomy slugs", () => {
    expect(slugify("Artificial Intelligence & Robotics")).toBe("artificial-intelligence-robotics");
  });
});
