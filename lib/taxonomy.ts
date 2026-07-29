import { prisma } from "@/lib/db";

export async function getCategoryOptions() {
  return prisma.category.findMany({
    select: { slug: true, label: true },
    orderBy: { label: "asc" },
  });
}

export async function getEventTypeOptions() {
  return prisma.eventType.findMany({
    select: { slug: true, label: true },
    orderBy: { label: "asc" },
  });
}

export async function getRegionOptions() {
  return prisma.region.findMany({
    select: { slug: true, label: true },
    orderBy: { label: "asc" },
  });
}
