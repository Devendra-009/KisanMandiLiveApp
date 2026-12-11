import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 120 },
  titleHi: { type: String, maxlength: 120, default: "" },
  body: { type: String, required: true, maxlength: 6000 },
  bodyHi: { type: String, maxlength: 6000, default: "" },
  kind: { type: String, enum: ["news", "announcement"], default: "news" },
  imageUrl: { type: String, default: "" },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
schema.index({ isActive: 1, createdAt: -1, _id: -1 });
schema.index({ isActive: 1, kind: 1, createdAt: -1 });
export default mongoose.model("News", schema);
