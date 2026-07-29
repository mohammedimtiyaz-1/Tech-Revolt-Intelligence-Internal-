import crypto from "node:crypto";
import { prisma } from "@/lib/db";
import { normalizeTitle } from "@/lib/normalize";

const NEAR_DUPLICATE_WINDOW_HOURS = 48;
const SIMILARITY_THRESHOLD = 0.6;

export function hashTitle(normalizedTitle: string): string {
  return crypto.createHash("sha256").update(normalizedTitle).digest("hex");
}

export type DuplicateResolution = {
  normalizedTitle: string;
  contentHash: string;
  /** Set on the new Article row: null if this item is canonical. */
  duplicateOfId: string | null;
  /**
   * Present when the new (earlier) item displaces an existing canonical.
   * After the new Article is inserted, call repointClusterToNewCanonical
   * with this id and the new article's id.
   */
  displacedCanonicalId: string | null;
};

/**
 * Determines whether an incoming article is a duplicate of an existing one.
 * Read-only — does not mutate the database. Resolves against the ultimate
 * canonical article in a cluster (earliest publishedAt), never chaining
 * through an intermediate duplicate.
 */
export async function resolveDuplicate(
  rawTitle: string,
  publishedAt: Date
): Promise<DuplicateResolution> {
  const normalizedTitle = normalizeTitle(rawTitle);
  const contentHash = hashTitle(normalizedTitle);

  const exactMatch = await prisma.article.findFirst({
    where: { contentHash },
    select: { id: true, duplicateOfId: true },
  });

  if (exactMatch) {
    return finalizeAgainstCluster(exactMatch.duplicateOfId ?? exactMatch.id, publishedAt, normalizedTitle, contentHash);
  }

  const windowStart = new Date(publishedAt.getTime() - NEAR_DUPLICATE_WINDOW_HOURS * 3600_000);
  const windowEnd = new Date(publishedAt.getTime() + NEAR_DUPLICATE_WINDOW_HOURS * 3600_000);

  const nearMatches = await prisma.$queryRaw<
    { id: string; duplicateOfId: string | null; sim: number }[]
  >`
    SELECT id, "duplicateOfId", similarity("normalizedTitle", ${normalizedTitle}) AS sim
    FROM "Article"
    WHERE "publishedAt" BETWEEN ${windowStart} AND ${windowEnd}
    ORDER BY sim DESC
    LIMIT 5;
  `;

  const best = nearMatches.find((m) => m.sim >= SIMILARITY_THRESHOLD);
  if (!best) {
    return { normalizedTitle, contentHash, duplicateOfId: null, displacedCanonicalId: null };
  }

  return finalizeAgainstCluster(best.duplicateOfId ?? best.id, publishedAt, normalizedTitle, contentHash);
}

async function finalizeAgainstCluster(
  canonicalId: string,
  incomingPublishedAt: Date,
  normalizedTitle: string,
  contentHash: string
): Promise<DuplicateResolution> {
  const canonical = await prisma.article.findUniqueOrThrow({
    where: { id: canonicalId },
    select: { id: true, publishedAt: true },
  });

  if (incomingPublishedAt < canonical.publishedAt) {
    // The new item predates the current canonical — it will become the new
    // canonical once inserted. Caller must repoint the cluster afterward.
    return {
      normalizedTitle,
      contentHash,
      duplicateOfId: null,
      displacedCanonicalId: canonical.id,
    };
  }

  return { normalizedTitle, contentHash, duplicateOfId: canonical.id, displacedCanonicalId: null };
}

/**
 * Repoints an old canonical article (and everything already pointing at it)
 * to a new canonical article. Call after inserting the new article when
 * resolveDuplicate returned a non-null displacedCanonicalId.
 */
export async function repointClusterToNewCanonical(
  oldCanonicalId: string,
  newCanonicalId: string
): Promise<void> {
  await prisma.$transaction([
    prisma.article.updateMany({
      where: { duplicateOfId: oldCanonicalId },
      data: { duplicateOfId: newCanonicalId },
    }),
    prisma.article.update({
      where: { id: oldCanonicalId },
      data: { duplicateOfId: newCanonicalId },
    }),
  ]);
}
