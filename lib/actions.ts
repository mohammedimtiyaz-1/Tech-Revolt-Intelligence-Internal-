"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

export async function saveArticle(articleId: string) {
  await prisma.savedArticle.upsert({
    where: { articleId },
    update: {},
    create: { articleId },
  });
  revalidatePath(`/article/${articleId}`);
  revalidatePath("/saved");
}

export async function unsaveArticle(articleId: string) {
  await prisma.savedArticle.deleteMany({ where: { articleId } });
  revalidatePath(`/article/${articleId}`);
  revalidatePath("/saved");
}

export async function toggleSourceActive(sourceId: string, active: boolean) {
  await prisma.source.update({ where: { id: sourceId }, data: { active } });
  revalidatePath("/settings");
}

export async function createSource(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const feedUrl = String(formData.get("feedUrl") ?? "").trim();
  const publicationName = String(formData.get("publicationName") ?? "").trim();
  const pollIntervalMins = Number(formData.get("pollIntervalMins") ?? 30);

  if (!name || !feedUrl || !publicationName) return;

  const slugify = (input: string) =>
    input.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");

  const publication = await prisma.publication.upsert({
    where: { slug: slugify(publicationName) },
    update: {},
    create: { slug: slugify(publicationName), name: publicationName },
  });

  await prisma.source.create({
    data: {
      name,
      feedUrl,
      publicationId: publication.id,
      pollIntervalMins: Number.isFinite(pollIntervalMins) && pollIntervalMins > 0 ? pollIntervalMins : 30,
      active: true,
    },
  });

  revalidatePath("/settings");
}
