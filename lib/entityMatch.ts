import { prisma } from "@/lib/db";

type Matchable = {
  id: string;
  name: string;
  aliases: string[];
};

export type EntityMatch = {
  id: string;
  matchedAs: string;
};

function escapeForRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Case-insensitive whole-word scan of `text` against a list of entities,
 * each identified by a name plus alias strings. Longest alias first so a
 * more specific alias (e.g. "OpenAI Inc") wins over a shorter one ("AI")
 * that happens to be a substring.
 */
export function matchEntities(text: string, entities: Matchable[]): EntityMatch[] {
  const candidates: { id: string; alias: string }[] = [];
  for (const entity of entities) {
    for (const alias of [entity.name, ...entity.aliases]) {
      if (alias.trim().length === 0) continue;
      candidates.push({ id: entity.id, alias });
    }
  }
  candidates.sort((a, b) => b.alias.length - a.alias.length);

  const matches: EntityMatch[] = [];
  const matchedIds = new Set<string>();
  for (const { id, alias } of candidates) {
    if (matchedIds.has(id)) continue;
    const pattern = new RegExp(`\\b${escapeForRegex(alias)}\\b`, "i");
    if (pattern.test(text)) {
      matches.push({ id, matchedAs: alias });
      matchedIds.add(id);
    }
  }
  return matches;
}

export async function matchTags(text: string): Promise<EntityMatch[]> {
  const tags = await prisma.tag.findMany({
    select: { id: true, name: true, aliases: true },
  });
  return matchEntities(text, tags);
}

export async function matchCountries(text: string): Promise<EntityMatch[]> {
  const countries = await prisma.country.findMany({
    select: { id: true, label: true, aliases: true },
  });
  return matchEntities(
    text,
    countries.map((c) => ({ id: c.id, name: c.label, aliases: c.aliases }))
  );
}
