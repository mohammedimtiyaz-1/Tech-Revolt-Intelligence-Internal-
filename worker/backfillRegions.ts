import "dotenv/config";
import { prisma } from "@/lib/db";

async function main() {
  const articles = await prisma.article.findMany({
    where: { regionId: null },
    select: { id: true, articleCountries: { select: { countryId: true }, take: 1 } },
  });

  let updated = 0;
  for (const article of articles) {
    const countryId = article.articleCountries[0]?.countryId;
    if (!countryId) continue;
    const country = await prisma.country.findUnique({ where: { id: countryId }, select: { regionId: true } });
    if (!country) continue;
    await prisma.article.update({ where: { id: article.id }, data: { regionId: country.regionId } });
    updated++;
  }
  console.log(`Backfilled region for ${updated}/${articles.length} articles.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
