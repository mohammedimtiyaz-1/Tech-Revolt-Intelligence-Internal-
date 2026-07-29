import "dotenv/config";
import cron from "node-cron";
import { pollDueSources } from "@/worker/pollSources";

const once = process.argv.includes("--once");

async function main() {
  if (once) {
    await pollDueSources({ force: true });
    process.exit(0);
  }

  console.log("[worker] starting scheduler — polling every minute for due sources");
  await pollDueSources();
  cron.schedule("* * * * *", () => {
    pollDueSources().catch((err) => console.error("[worker] poll cycle failed:", err));
  });
}

main().catch((err) => {
  console.error("[worker] fatal error:", err);
  process.exit(1);
});
