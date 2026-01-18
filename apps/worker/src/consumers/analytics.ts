import { prisma } from "../lib/db";

interface AnalyticsEvent {
  urlId: string;
  ip: string;
  userAgent?: string;
  referer?: string;
  timestamp: string;
}

export async function handleAnalyticsEvent(event: AnalyticsEvent) {
  console.log("Processing event", event);
  
  // Hash IP in real app. For learning, we might just store it or mock hash.
  // Using simple base64 mock of IP for "hashing" to skip crypto dependency or just use string
  const ipHash = Buffer.from(event.ip || "unknown").toString('base64'); 

  await prisma.urlEvent.create({
    data: {
      urlId: event.urlId,
      ipHash: ipHash,
      userAgent: event.userAgent,
      referer: event.referer,
      createdAt: event.timestamp ? new Date(event.timestamp) : undefined,
    },
  });
}
