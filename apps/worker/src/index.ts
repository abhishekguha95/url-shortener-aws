import { consume } from "./lib/sqs";
import { handleAnalyticsEvent } from "./consumers/analytics";

console.log("Worker service starting...");

consume(async (message) => {
  await handleAnalyticsEvent(message);
}).catch((err) => {
  console.error("Worker crashed", err);
  process.exit(1);
});
