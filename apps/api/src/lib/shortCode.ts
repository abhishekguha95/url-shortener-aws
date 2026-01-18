import crypto from "crypto";

export function generateShortCode() {
  return crypto.randomBytes(4).toString("hex"); // 8 chars
}
