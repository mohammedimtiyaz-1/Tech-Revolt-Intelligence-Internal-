import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, SourceType } from "@prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// ---------- Dimension 1: Categories (technology domain / sector) ----------
const CATEGORIES = [
  "Artificial Intelligence",
  "Agentic AI",
  "Sovereign AI",
  "Physical AI",
  "Edge AI",
  "Robotics",
  "Semiconductors",
  "Cloud Computing",
  "Data Centres & Infrastructure",
  "Cybersecurity",
  "Blockchain",
  "Cryptocurrency",
  "Digital Assets",
  "Fintech",
  "Enterprise Technology",
  "Developer Tools",
  "Open Source",
  "Quantum Computing",
  "Telecommunications",
  "Mobility",
  "Logistics Technology",
  "Climate Technology",
  "Energy Technology",
  "Defence Technology",
  "Space Technology",
  "Health Technology",
  "Biotechnology",
  "Consumer Technology",
  "Manufacturing",
  "Startups",
  "Other",
];

// ---------- Dimension 2: Event Types (what happened / market action) ----------
const EVENT_TYPES = [
  "Funding Round",
  "Acquisition",
  "Merger",
  "IPO",
  "Product Launch",
  "Partnership",
  "Government Policy",
  "Regulation",
  "Research Breakthrough",
  "Leadership Change",
  "Market Expansion",
  "Contract Award",
  "Infrastructure Deployment",
  "Layoffs",
];

// ---------- Dimension 3: Regions + Countries ----------
// GCC is seeded as its own region, distinct from Middle East, per an
// explicit editorial call: Gulf coverage (sovereign wealth, Vision-2030
// style stories) deserves a first-class lens rather than sitting inside
// a broader Middle East bucket.
const REGIONS: Record<string, string[]> = {
  Global: [],
  "North America": ["United States", "Canada", "Mexico"],
  Europe: ["United Kingdom", "Germany", "France", "Netherlands", "Ireland", "Switzerland", "Sweden"],
  "Middle East": ["Israel", "Turkey", "Jordan"],
  GCC: ["Saudi Arabia", "United Arab Emirates", "Qatar", "Bahrain", "Kuwait", "Oman"],
  Africa: ["Nigeria", "Kenya", "South Africa", "Egypt"],
  Asia: ["China", "Japan", "South Korea", "Taiwan", "Hong Kong"],
  "South Asia": ["India", "Pakistan", "Bangladesh", "Sri Lanka"],
  "Southeast Asia": ["Singapore", "Indonesia", "Vietnam", "Thailand", "Philippines", "Malaysia"],
  Australia: ["Australia", "New Zealand"],
  "Latin America": ["Brazil", "Argentina", "Chile", "Colombia"],
};

// ---------- Dimension 4: Starter Tags (companies / people / technologies) ----------
const TAGS: { type: string; name: string; aliases?: string[] }[] = [
  { type: "company", name: "OpenAI" },
  { type: "company", name: "Anthropic" },
  { type: "company", name: "Google", aliases: ["Alphabet"] },
  { type: "company", name: "Microsoft" },
  { type: "company", name: "Meta", aliases: ["Facebook"] },
  { type: "company", name: "Amazon" },
  { type: "company", name: "NVIDIA" },
  { type: "company", name: "Apple" },
  { type: "person", name: "Sam Altman" },
  { type: "person", name: "Elon Musk" },
  { type: "person", name: "Satya Nadella" },
  { type: "person", name: "Jensen Huang" },
  { type: "technology", name: "GPT-4" },
  { type: "technology", name: "GPT-5" },
  { type: "technology", name: "Kubernetes" },
  { type: "technology", name: "Ethereum" },
  { type: "technology", name: "LLM", aliases: ["large language model"] },
];

// ---------- Sources (real public RSS feeds) ----------
type SeedSource = {
  publication: string;
  homepageUrl: string;
  sourceName: string;
  feedUrl: string;
  type: SourceType;
  defaultCategory: string;
};

const SOURCES: SeedSource[] = [
  { publication: "TechCrunch", homepageUrl: "https://techcrunch.com", sourceName: "TechCrunch — Main Feed", feedUrl: "https://techcrunch.com/feed/", type: "RSS", defaultCategory: "Enterprise Technology" },
  { publication: "TechCrunch", homepageUrl: "https://techcrunch.com", sourceName: "TechCrunch — Startups", feedUrl: "https://techcrunch.com/category/startups/feed/", type: "RSS", defaultCategory: "Startups" },
  { publication: "The Verge", homepageUrl: "https://www.theverge.com", sourceName: "The Verge — Main Feed", feedUrl: "https://www.theverge.com/rss/index.xml", type: "RSS", defaultCategory: "Consumer Technology" },
  { publication: "Ars Technica", homepageUrl: "https://arstechnica.com", sourceName: "Ars Technica — Main Feed", feedUrl: "https://feeds.arstechnica.com/arstechnica/index", type: "RSS", defaultCategory: "Enterprise Technology" },
  { publication: "Wired", homepageUrl: "https://www.wired.com", sourceName: "Wired — Main Feed", feedUrl: "https://www.wired.com/feed/rss", type: "RSS", defaultCategory: "Consumer Technology" },
  { publication: "Engadget", homepageUrl: "https://www.engadget.com", sourceName: "Engadget — Main Feed", feedUrl: "https://www.engadget.com/rss.xml", type: "RSS", defaultCategory: "Consumer Technology" },
  { publication: "VentureBeat", homepageUrl: "https://venturebeat.com", sourceName: "VentureBeat — Main Feed", feedUrl: "https://venturebeat.com/feed/", type: "RSS", defaultCategory: "Startups" },
  { publication: "Crunchbase News", homepageUrl: "https://news.crunchbase.com", sourceName: "Crunchbase News — Main Feed", feedUrl: "https://news.crunchbase.com/feed/", type: "RSS", defaultCategory: "Startups" },
  { publication: "Krebs on Security", homepageUrl: "https://krebsonsecurity.com", sourceName: "Krebs on Security — Main Feed", feedUrl: "https://krebsonsecurity.com/feed/", type: "RSS", defaultCategory: "Cybersecurity" },
  { publication: "The Hacker News", homepageUrl: "https://thehackernews.com", sourceName: "The Hacker News — Main Feed", feedUrl: "https://feeds.feedburner.com/TheHackersNews", type: "RSS", defaultCategory: "Cybersecurity" },
  { publication: "BleepingComputer", homepageUrl: "https://www.bleepingcomputer.com", sourceName: "BleepingComputer — Main Feed", feedUrl: "https://www.bleepingcomputer.com/feed/", type: "RSS", defaultCategory: "Cybersecurity" },
  { publication: "CoinDesk", homepageUrl: "https://www.coindesk.com", sourceName: "CoinDesk — Main Feed", feedUrl: "https://www.coindesk.com/arc/outboundfeeds/rss/", type: "RSS", defaultCategory: "Blockchain" },
  { publication: "Cointelegraph", homepageUrl: "https://cointelegraph.com", sourceName: "Cointelegraph — Main Feed", feedUrl: "https://cointelegraph.com/rss", type: "RSS", defaultCategory: "Blockchain" },
  { publication: "Decrypt", homepageUrl: "https://decrypt.co", sourceName: "Decrypt — Main Feed", feedUrl: "https://decrypt.co/feed", type: "RSS", defaultCategory: "Blockchain" },
  { publication: "The Block", homepageUrl: "https://www.theblock.co", sourceName: "The Block — Main Feed", feedUrl: "https://www.theblock.co/rss.xml", type: "RSS", defaultCategory: "Blockchain" },
  { publication: "U.S. Securities and Exchange Commission", homepageUrl: "https://www.sec.gov", sourceName: "SEC — Press Releases", feedUrl: "https://www.sec.gov/news/pressreleases.rss", type: "GOVERNMENT", defaultCategory: "Other" },
  { publication: "U.S. Federal Trade Commission", homepageUrl: "https://www.ftc.gov", sourceName: "FTC — Press Releases", feedUrl: "https://www.ftc.gov/feeds/press-release.xml", type: "GOVERNMENT", defaultCategory: "Other" },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function main() {
  console.log("Seeding categories...");
  const categoryBySlug = new Map<string, string>();
  for (const label of CATEGORIES) {
    const slug = slugify(label);
    const category = await prisma.category.upsert({
      where: { slug },
      update: { label },
      create: { slug, label },
    });
    categoryBySlug.set(slug, category.id);
  }

  console.log("Seeding event types...");
  for (const label of EVENT_TYPES) {
    const slug = slugify(label);
    await prisma.eventType.upsert({
      where: { slug },
      update: { label },
      create: { slug, label },
    });
  }

  console.log("Seeding regions and countries...");
  for (const [regionLabel, countries] of Object.entries(REGIONS)) {
    const regionSlug = slugify(regionLabel);
    const region = await prisma.region.upsert({
      where: { slug: regionSlug },
      update: { label: regionLabel },
      create: { slug: regionSlug, label: regionLabel },
    });
    for (const countryLabel of countries) {
      const countrySlug = slugify(countryLabel);
      await prisma.country.upsert({
        where: { slug: countrySlug },
        update: { label: countryLabel, regionId: region.id },
        create: { slug: countrySlug, label: countryLabel, regionId: region.id, aliases: [] },
      });
    }
  }

  console.log("Seeding starter tags...");
  for (const tag of TAGS) {
    const slug = slugify(tag.name);
    await prisma.tag.upsert({
      where: { slug },
      update: { name: tag.name, type: tag.type, aliases: tag.aliases ?? [] },
      create: { slug, name: tag.name, type: tag.type, aliases: tag.aliases ?? [] },
    });
  }

  console.log("Seeding publications and sources...");
  for (const src of SOURCES) {
    const pubSlug = slugify(src.publication);
    const publication = await prisma.publication.upsert({
      where: { slug: pubSlug },
      update: { name: src.publication, homepageUrl: src.homepageUrl },
      create: { slug: pubSlug, name: src.publication, homepageUrl: src.homepageUrl },
    });

    const defaultCategoryId = categoryBySlug.get(slugify(src.defaultCategory));

    await prisma.source.upsert({
      where: { feedUrl: src.feedUrl },
      update: {
        name: src.sourceName,
        type: src.type,
        publicationId: publication.id,
        defaultCategoryId,
      },
      create: {
        name: src.sourceName,
        type: src.type,
        feedUrl: src.feedUrl,
        publicationId: publication.id,
        defaultCategoryId,
        pollIntervalMins: 20,
        active: true,
      },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
