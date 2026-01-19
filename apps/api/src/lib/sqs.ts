import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

const QUEUE_URL = process.env.QUEUE_URL || "http://localhost:4566/000000000000/analytics-queue";
const SQS_ENDPOINT =
  process.env.SQS_ENDPOINT ||
  (QUEUE_URL.includes("localhost") ? "http://localhost:4566" : undefined);
const REGION = process.env.AWS_REGION || "us-east-1";

export const sqsClient = new SQSClient({
  region: REGION,
  endpoint: SQS_ENDPOINT, // SDK handles undefined logic
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "test",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "test",
  },
});

export async function sendAnalyticsEvent(event: any) {
  try {
    await sqsClient.send(
      new SendMessageCommand({
        QueueUrl: QUEUE_URL,
        MessageBody: JSON.stringify(event),
      })
    );
  } catch (error) {
    console.error("Failed to send analytics event", error);
    // Don't crash the request
  }
}
