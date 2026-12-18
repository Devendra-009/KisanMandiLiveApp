import "../src/config/env.js";
import mongoose from "mongoose";
import Message from "../src/modules/chat/chat.model.js";
import { chatKey, encryptMessage } from "../src/modules/chat/chat.crypto.js";

chatKey();
if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
await mongoose.connect(process.env.MONGODB_URI);
try {
  let encrypted = 0;
  const pending = Message.find({ messageEncrypted: { $ne: true } }).select("_id sender receiver message").lean().cursor();
  for await (const row of pending) {
    const result = await Message.updateOne(
      { _id: row._id, messageEncrypted: { $ne: true }, message: row.message },
      { $set: { message: encryptMessage(row.message, row._id, row.sender, row.receiver), messageEncrypted: true } },
      { timestamps: false },
    );
    encrypted += result.modifiedCount;
  }
  console.log("Messages encrypted:", encrypted);
} finally {
  await mongoose.disconnect();
}
