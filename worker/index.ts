import "dotenv/config";
import { pollDueSources } from "@/worker/pollSources";

async function main() {
  const result = await pollDueSources({ force: true });
  console.log("[worker] one-off poll complete:", result);
}

main().catch((err) => {
  console.error("[worker] fatal error:", err);
  process.exit(1);
});
