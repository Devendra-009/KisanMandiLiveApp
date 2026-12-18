import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import ApiError from "../../utils/ApiError.js";

export function chatKey() {
  const value = process.env.CHAT_ENCRYPTION_KEY;
  if (!/^[a-f0-9]{64}$/i.test(value ?? "")) throw new ApiError(503, "Chat encryption is not configured.");
  return Buffer.from(value, "hex");
}
const context = (id, sender, receiver) => Buffer.from([id, sender, receiver].map(value => String(value?._id ?? value)).join(":"));

export function encryptMessage(text, id, sender, receiver) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", chatKey(), iv);
  cipher.setAAD(context(id, sender, receiver));
  const ciphertext = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map(part => part.toString("base64url")).join(".");
}

export function readableMessage(document) {
  const row = document?.toObject ? document.toObject() : document;
  if (!row) return row;
  const { messageEncrypted, ...result } = row;
  if (!messageEncrypted) return result;
  const [iv, tag, ciphertext] = row.message.split(".").map(part => Buffer.from(part, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", chatKey(), iv);
  decipher.setAAD(context(row._id, row.sender, row.receiver));
  decipher.setAuthTag(tag);
  return { ...result, message: Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8") };
}
