import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ prisma: {} }));

import { matchEntities } from "../../lib/entityMatch";

describe("entity matching", () => {
  it("uses the most specific alias and only returns each entity once", () => {
    const matches = matchEntities("OpenAI Inc announced an OpenAI model.", [
      { id: "openai", name: "OpenAI", aliases: ["OpenAI Inc"] },
    ]);

    expect(matches).toEqual([{ id: "openai", matchedAs: "OpenAI Inc" }]);
  });

  it("does not match aliases embedded in a longer word", () => {
    const matches = matchEntities("The metaverse is unrelated.", [
      { id: "meta", name: "Meta", aliases: [] },
    ]);

    expect(matches).toEqual([]);
  });
});
