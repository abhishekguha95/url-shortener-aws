import { SQSClient, ReceiveMessageCommand, DeleteMessageCommand } from "@aws-sdk/client-sqs";

const SQS_ENDPOINT = process.env.SQS_ENDPOINT; // Undefined in prod
const QUEUE_URL = process.env.QUEUE_URL || "http://localhost:4566/000000000000/analytics-queue";
const REGION = process.env.AWS_REGION || "us-east-1";

export const sqsClient = new SQSClient({
  region: REGION,
  endpoint: SQS_ENDPOINT,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "test",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "test",
  },
});

export async function consume(handler: (message: any) => Promise<void>) {
  console.log(`Starting SQS polling on ${QUEUE_URL}...`);
  
  while (true) {
    try {
      const { Messages } = await sqsClient.send(
        new ReceiveMessageCommand({
          QueueUrl: QUEUE_URL,
          MaxNumberOfMessages: 1,
          WaitTimeSeconds: 10, // Long polling
        })
      );

      if (Messages && Messages.length > 0) {
        for (const message of Messages) {
            if (message.Body && message.ReceiptHandle) {
                try {
                    const body = JSON.parse(message.Body);
                    await handler(body);
                    
                    // Delete message after processing
                    await sqsClient.send(new DeleteMessageCommand({
                        QueueUrl: QUEUE_URL,
                        ReceiptHandle: message.ReceiptHandle
                    }));
                } catch (err) {
                    console.error("Error processing message", err);
                }
            }
        }
      }
    } catch (error) {
      console.error("Polling error", error);
      await new Promise((resolve) => setTimeout(resolve, 5000)); // Backoff
    }
  }
}
