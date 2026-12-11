import mongoose from "mongoose";
import User from "../modules/user/user.model.js";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
  maxPoolSize: 10,
  minPoolSize: 0,
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 45000
});
    console.log(`✅ MongoDB Connected : ${conn.connection.host}`);

    if (process.env.NODE_ENV !== "production") {
      try {
        const indexes = await User.collection.indexes();
        const textIndex = indexes.find((index) => index.name === "fullName_text");

        // Older builds used the user's `language` field as MongoDB's text-index
        // language override. Drop only that legacy version. Keep the corrected
        // index once its override points to `_textLanguage`.
        if (textIndex && textIndex.language_override !== "_textLanguage") {
          await User.collection.dropIndex("fullName_text");
          console.log("🔧 Replacing legacy User fullName text index");
        }

        await User.syncIndexes();
      } catch (indexError) {
        console.warn("⚠️ User index sync warning:", indexError.message);
      }
    }
  } catch (error) {
    console.error("❌ MongoDB Connection Failed");
    console.error(error.message);
    process.exit(1);
  }
};

export default connectDB;
